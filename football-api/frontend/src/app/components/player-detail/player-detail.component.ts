import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { PlayersService, Player } from '../../services/players.service';
import { AuthService } from '../../services/auth.service';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData, ChartType } from 'chart.js';

@Component({
  selector: 'app-player-detail',
  standalone: true,
  imports: [CommonModule, BaseChartDirective],
  templateUrl: './player-detail.component.html',
  styleUrls: ['./player-detail.component.css']
})
export class PlayerDetailComponent implements OnInit {
  player: Player | null = null;
  loading = true;
  isAdmin = false;
  
  isAiLoading = false;
  aiReport: string | null = null;
  aiError: string | null = null;
  
  isAiModelInstalled = false;
  isCheckingAiStatus = true;
  isInstallingAi = false;

  public standardLabels = ['Ritmo', 'Tiro', 'Pase', 'Regate', 'Defensa', 'Físico'];
  public gkLabels = ['Estirada (DIV)', 'Parada (HAN)', 'Saque (KIC)', 'Reflejos (REF)', 'Velocidad (SPD)', 'Posición (POS)'];
  public currentLabels: string[] = [];
  public currentStats: number[] = [];

  public radarChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      r: {
        min: 0,
        max: 100,
        ticks: { stepSize: 20 },
        pointLabels: {
          font: { size: 14, family: 'Inter, sans-serif' }
        }
      }
    },
    plugins: {
      legend: { display: false }
    }
  };

  public radarChartData: ChartData<'radar'> = {
    labels: [],
    datasets: [
      { 
        data: [], 
        label: 'Stats', 
        fill: true, 
        backgroundColor: 'rgba(16, 185, 129, 0.4)', 
        borderColor: 'rgba(16, 185, 129, 1)', 
        pointBackgroundColor: 'rgba(16, 185, 129, 1)',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: 'rgba(16, 185, 129, 1)'
      }
    ]
  };
  public radarChartType: ChartType = 'radar';

  public timelineChartType: ChartType = 'line';
  public timelineChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: true, position: 'bottom' }
    },
    scales: {
      y: {
        min: 0,
        max: 100
      }
    }
  };
  public timelineChartData: ChartData<'line'> = {
    labels: [],
    datasets: []
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private playersService: PlayersService,
    private authService: AuthService
  ) {
    this.isAdmin = this.authService.isAdmin();
  }

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.loadPlayer(Number(idParam));
    }
  }

  loadPlayer(id: number): void {
    this.playersService.getPlayerById(id).subscribe({
      next: (data) => {
        this.player = data;
        
        const isGk = data.player_positions.includes('GK');
        this.currentLabels = isGk ? this.gkLabels : this.standardLabels;
        this.currentStats = isGk ? [
          data.goalkeeping_diving,
          data.goalkeeping_handling,
          data.goalkeeping_kicking,
          data.goalkeeping_reflexes,
          data.goalkeeping_speed,
          data.goalkeeping_positioning
        ] : [
          data.pace,
          data.shooting,
          data.passing,
          data.dribbling,
          data.defending,
          data.physic
        ];

        // Ensure new reference to trigger change detection in ng2-charts
        this.radarChartData = {
          labels: this.currentLabels,
          datasets: [
            { 
              ...this.radarChartData.datasets[0],
              data: this.currentStats
            }
          ]
        };
        
        this.loadTimeline(data.long_name);
        this.checkAiStatus();
        
        this.loading = false;
      },
      error: (err) => {
        console.error('Error fetching player', err);
        this.loading = false;
      }
    });
  }

  loadTimeline(name: string): void {
    this.playersService.getPlayerTimeline(name).subscribe({
      next: (data) => {
        if (!data || data.length === 0) return;
        
        const labels = data.map(d => d.fifa_version);
        const isGk = data[0].is_gk;

        let datasets: any[] = [
          {
            data: data.map(d => d.overall),
            label: 'Overall',
            borderColor: '#10b981',
            backgroundColor: 'rgba(16, 185, 129, 0.2)',
            fill: true,
            borderWidth: 3,
            tension: 0.3
          }
        ];

        if (isGk) {
          datasets.push(
            { data: data.map(d => d.gk_diving), label: 'Estirada (DIV)', borderColor: '#3b82f6', borderWidth: 2, tension: 0.3, hidden: true },
            { data: data.map(d => d.gk_handling), label: 'Parada (HAN)', borderColor: '#ef4444', borderWidth: 2, tension: 0.3, hidden: true },
            { data: data.map(d => d.gk_kicking), label: 'Saque (KIC)', borderColor: '#f59e0b', borderWidth: 2, tension: 0.3, hidden: true },
            { data: data.map(d => d.gk_reflexes), label: 'Reflejos (REF)', borderColor: '#8b5cf6', borderWidth: 2, tension: 0.3, hidden: true },
            { data: data.map(d => d.gk_speed), label: 'Velocidad (SPD)', borderColor: '#64748b', borderWidth: 2, tension: 0.3, hidden: true },
            { data: data.map(d => d.gk_positioning), label: 'Posición (POS)', borderColor: '#d946ef', borderWidth: 2, tension: 0.3, hidden: true }
          );
        } else {
          datasets.push(
            { data: data.map(d => d.pace), label: 'Ritmo', borderColor: '#3b82f6', borderWidth: 2, tension: 0.3, hidden: true },
            { data: data.map(d => d.shooting), label: 'Tiro', borderColor: '#ef4444', borderWidth: 2, tension: 0.3, hidden: true },
            { data: data.map(d => d.passing), label: 'Pase', borderColor: '#f59e0b', borderWidth: 2, tension: 0.3, hidden: true },
            { data: data.map(d => d.dribbling), label: 'Regate', borderColor: '#8b5cf6', borderWidth: 2, tension: 0.3, hidden: true },
            { data: data.map(d => d.defending), label: 'Defensa', borderColor: '#64748b', borderWidth: 2, tension: 0.3, hidden: true },
            { data: data.map(d => d.physic), label: 'Físico', borderColor: '#d946ef', borderWidth: 2, tension: 0.3, hidden: true }
          );
        }

        this.timelineChartData = {
          labels,
          datasets
        };
      },
      error: (err) => {
        console.error('Error fetching player timeline', err);
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/players']);
  }

  checkAiStatus(): void {
    this.playersService.getAiStatus().subscribe({
      next: (res) => {
        this.isAiModelInstalled = res.installed;
        this.isCheckingAiStatus = false;
      },
      error: () => {
        this.isAiModelInstalled = false;
        this.isCheckingAiStatus = false;
      }
    });
  }

  installAi(): void {
    this.isInstallingAi = true;
    this.aiError = null;
    this.playersService.installAiModel().subscribe({
      next: () => {
        this.isAiModelInstalled = true;
        this.isInstallingAi = false;
      },
      error: (err) => {
        console.error('Error installing AI model', err);
        this.isInstallingAi = false;
        this.aiError = 'Ocurrió un error al intentar inicializar el modelo. Verifica que Ollama esté corriendo.';
      }
    });
  }

  generateAiReport(): void {
    if (!this.player) return;
    this.isAiLoading = true;
    this.aiError = null;
    this.aiReport = null;

    this.playersService.generateAiAnalysis(this.player.id).subscribe({
      next: (res) => {
        this.aiReport = res.analysis;
        this.isAiLoading = false;
      },
      error: (err) => {
        console.error('Error generating AI report', err);
        this.aiError = 'Ocurrió un error al intentar generar el análisis. Verifica que el motor de IA esté encendido y operativo.';
        this.isAiLoading = false;
      }
    });
  }

  editProfile(): void {
    if (this.player) {
      this.router.navigate(['/players', this.player.id, 'edit']);
    }
  }

  getStatColor(stat: number): string {
    if (stat >= 80) return 'stat-high';
    if (stat >= 60) return 'stat-med';
    return 'stat-low';
  }
}

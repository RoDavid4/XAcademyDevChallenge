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
        
        this.loading = false;
      },
      error: (err) => {
        console.error('Error fetching player', err);
        this.loading = false;
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/players']);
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

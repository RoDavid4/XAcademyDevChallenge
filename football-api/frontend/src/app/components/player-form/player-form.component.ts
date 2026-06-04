import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PlayersService, Player } from '../../services/players.service';

@Component({
  selector: 'app-player-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './player-form.component.html',
  styleUrls: ['./player-form.component.css']
})
export class PlayerFormComponent implements OnInit {
  editForm!: FormGroup;
  loading = false;
  saving = false;
  playerId: number | null = null;
  isEditMode = false;
  
  availablePositions = ['GK', 'CB', 'RB', 'LB', 'RWB', 'LWB', 'CDM', 'CM', 'CAM', 'RM', 'LM', 'RW', 'LW', 'CF', 'ST'];
  fifaVersions = ['15', '16', '17', '18', '19'];

  constructor(
    private fb: FormBuilder,
    private playersService: PlayersService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.playerId = Number(idParam);
      this.isEditMode = true;
      this.loading = true;
    }
    
    this.initForm();
    this.updateDynamicValidators();
    
    if (this.isEditMode) {
      this.loadPlayer();
    }
  }

  initForm(): void {
    this.editForm = this.fb.group({
      long_name: ['', Validators.required],
      club_name: ['', Validators.required],
      nationality_name: ['', Validators.required],
      player_positions: [[], Validators.required],
      age: [20, [Validators.required, Validators.min(15), Validators.max(50)]],
      fifa_version: ['15', Validators.required],
      overall: [1, [Validators.required, Validators.min(1), Validators.max(99)]],
      
      pace: [1],
      shooting: [1],
      passing: [1],
      dribbling: [1],
      defending: [1],
      physic: [1],
      
      goalkeeping_diving: [1],
      goalkeeping_handling: [1],
      goalkeeping_kicking: [1],
      goalkeeping_positioning: [1],
      goalkeeping_reflexes: [1],
      goalkeeping_speed: [1]
    });
  }

  updateDynamicValidators(): void {
    if (!this.editForm) return;

    const outfieldStats = ['pace', 'shooting', 'passing', 'dribbling', 'defending', 'physic'];
    const gkStats = ['goalkeeping_diving', 'goalkeeping_handling', 'goalkeeping_kicking', 'goalkeeping_positioning', 'goalkeeping_reflexes', 'goalkeeping_speed'];

    if (this.isGk) {
      outfieldStats.forEach(stat => {
        this.editForm.get(stat)?.clearValidators();
        this.editForm.get(stat)?.updateValueAndValidity({ emitEvent: false });
      });
      gkStats.forEach(stat => {
        this.editForm.get(stat)?.setValidators([Validators.required, Validators.min(1), Validators.max(99)]);
        this.editForm.get(stat)?.updateValueAndValidity({ emitEvent: false });
      });
    } else {
      gkStats.forEach(stat => {
        this.editForm.get(stat)?.clearValidators();
        this.editForm.get(stat)?.updateValueAndValidity({ emitEvent: false });
      });
      outfieldStats.forEach(stat => {
        this.editForm.get(stat)?.setValidators([Validators.required, Validators.min(1), Validators.max(99)]);
        this.editForm.get(stat)?.updateValueAndValidity({ emitEvent: false });
      });
    }
  }

  isPositionSelected(pos: string): boolean {
    const current = this.editForm.get('player_positions')?.value as string[] || [];
    return current.includes(pos);
  }

  isPositionDisabled(pos: string): boolean {
    const current = this.editForm.get('player_positions')?.value as string[] || [];
    if (pos === 'GK') {
      return current.length > 0 && !current.includes('GK');
    } else {
      return current.includes('GK');
    }
  }

  togglePosition(pos: string, event: Event): void {
    const isChecked = (event.target as HTMLInputElement).checked;
    let current = [...(this.editForm.get('player_positions')?.value as string[] || [])];
    
    if (isChecked) {
      if (pos === 'GK') {
        current = ['GK'];
      } else {
        current = current.filter(p => p !== 'GK');
        current.push(pos);
      }
    } else {
      current = current.filter(p => p !== pos);
    }
    
    this.editForm.get('player_positions')?.setValue(current);
    this.editForm.get('player_positions')?.markAsTouched();
    this.updateDynamicValidators();
  }

  get isGk(): boolean {
    const pos = this.editForm.get('player_positions')?.value || [];
    return pos.includes('GK');
  }

  loadPlayer(): void {
    if (!this.playerId) return;
    this.playersService.getPlayerById(this.playerId).subscribe({
      next: (player) => {
        const posArray = player.player_positions.split(',').map(p => p.trim()).filter(p => p.length > 0);
        let fifaVer = player.fifa_version;
        if (fifaVer && fifaVer.endsWith('.0')) {
          fifaVer = fifaVer.replace('.0', '');
        }
        
        this.editForm.patchValue({
          ...player,
          fifa_version: fifaVer,
          player_positions: posArray
        });
        
        this.updateDynamicValidators();
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
      }
    });
  }

  save(): void {
    if (this.editForm.invalid) {
      this.editForm.markAllAsTouched();
      return;
    }
    
    this.saving = true;
    const formValue = this.editForm.value;
    
    const payload: any = {
      ...formValue,
      player_positions: formValue.player_positions.join(', ')
    };

    if (this.isGk) {
      delete payload.pace;
      delete payload.shooting;
      delete payload.passing;
      delete payload.dribbling;
      delete payload.defending;
      delete payload.physic;
    } else {
      delete payload.goalkeeping_diving;
      delete payload.goalkeeping_handling;
      delete payload.goalkeeping_kicking;
      delete payload.goalkeeping_positioning;
      delete payload.goalkeeping_reflexes;
      delete payload.goalkeeping_speed;
    }

    if (this.isEditMode && this.playerId) {
      this.playersService.updatePlayer(this.playerId, payload).subscribe({
        next: () => this.router.navigate(['/players', this.playerId]),
        error: (err) => { console.error(err); this.saving = false; }
      });
    } else {
      this.playersService.createPlayer(payload).subscribe({
        next: () => this.router.navigate(['/players']),
        error: (err) => { console.error(err); this.saving = false; }
      });
    }
  }

  cancel(): void {
    if (this.isEditMode && this.playerId) {
      this.router.navigate(['/players', this.playerId]);
    } else {
      this.router.navigate(['/players']);
    }
  }
}

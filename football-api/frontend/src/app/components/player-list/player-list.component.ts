import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { PlayersService, Player } from '../../services/players.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-player-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './player-list.component.html',
  styleUrls: ['./player-list.component.css']
})
export class PlayerListComponent implements OnInit {
  players: Player[] = [];
  
  // Pagination
  currentPage = 1;
  totalPages = 1;
  totalItems = 0;
  itemsPerPage = 10;
  
  // Filters
  filterName = '';
  filterClub = '';
  filterPosition = '';
  
  loading = false;
  isAdmin = false;
  
  uploadingCsv = false;
  uploadResult: { success: number; failed: number } | null = null;

  constructor(
    private playersService: PlayersService,
    private router: Router,
    private authService: AuthService
  ) {
    this.isAdmin = this.authService.isAdmin();
  }

  ngOnInit(): void {
    this.loadPlayers();
  }

  loadPlayers(): void {
    this.loading = true;
    this.playersService.getPlayers(
      this.currentPage, 
      this.itemsPerPage, 
      this.filterName, 
      this.filterClub, 
      this.filterPosition
    ).subscribe({
      next: (response) => {
        this.players = response.data;
        this.currentPage = response.meta.currentPage;
        this.totalPages = response.meta.totalPages;
        this.totalItems = response.meta.totalItems;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading players', err);
        this.loading = false;
      }
    });
  }

  applyFilters(): void {
    this.currentPage = 1;
    this.loadPlayers();
  }

  exportCsv(): void {
    this.playersService.exportPlayers(this.filterName, this.filterClub, this.filterPosition).subscribe({
      next: (blob: Blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'players.csv';
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        a.remove();
      },
      error: (err) => console.error('Error exporting CSV', err)
    });
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.loadPlayers();
    }
  }

  viewDetail(id: number): void {
    this.router.navigate(['/players', id]);
  }

  createPlayer(): void {
    this.router.navigate(['/players/create']);
  }

  logout(): void {
    this.authService.logout();
  }

  onFileSelected(event: any): void {
    const file: File = event.target.files[0];
    if (file) {
      if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
        alert('Por favor, selecciona un archivo CSV válido.');
        return;
      }
      this.uploadingCsv = true;
      this.uploadResult = null;
      this.playersService.uploadCsv(file).subscribe({
        next: (res) => {
          this.uploadingCsv = false;
          this.uploadResult = res;
          this.applyFilters();
        },
        error: (err) => {
          console.error('Error uploading CSV', err);
          this.uploadingCsv = false;
          alert('Error al procesar el archivo CSV.');
        }
      });
      event.target.value = null;
    }
  }
}

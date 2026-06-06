import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Player {
  id: number;
  fifa_version: string;
  long_name: string;
  club_name: string;
  player_positions: string;
  nationality_name: string;
  age: number;
  overall: number;
  pace: number;
  shooting: number;
  passing: number;
  dribbling: number;
  defending: number;
  physic: number;
  goalkeeping_diving: number;
  goalkeeping_handling: number;
  goalkeeping_kicking: number;
  goalkeeping_positioning: number;
  goalkeeping_reflexes: number;
  goalkeeping_speed: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    totalItems: number;
    itemCount: number;
    itemsPerPage: number;
    totalPages: number;
    currentPage: number;
  };
}

@Injectable({
  providedIn: 'root'
})
export class PlayersService {
  private apiUrl = 'http://localhost:3000/api/players';

  constructor(private http: HttpClient) {}

  getPlayers(page: number = 1, limit: number = 10, name?: string, club?: string, position?: string): Observable<PaginatedResponse<Player>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('limit', limit.toString());
      
    if (name) params = params.set('long_name', name);
    if (club) params = params.set('club_name', club);
    if (position) params = params.set('player_positions', position);

    return this.http.get<PaginatedResponse<Player>>(this.apiUrl, { params });
  }

  getPlayerById(id: number): Observable<Player> {
    return this.http.get<Player>(`${this.apiUrl}/${id}`);
  }

  getPlayerTimeline(name: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/timeline`, { params: { name } });
  }

  generateAiAnalysis(id: number): Observable<{ analysis: string }> {
    return this.http.post<{ analysis: string }>(`${this.apiUrl}/${id}/ai-analysis`, {});
  }

  getAiStatus(): Observable<{ installed: boolean }> {
    return this.http.get<{ installed: boolean }>(`${this.apiUrl}/ai/status`);
  }

  installAiModel(): Observable<any> {
    return this.http.post(`${this.apiUrl}/ai/install`, {});
  }

  updatePlayer(id: number, data: Partial<Player>): Observable<Player> {
    return this.http.patch<Player>(`${this.apiUrl}/${id}`, data);
  }

  createPlayer(data: any): Observable<Player> {
    return this.http.post<Player>(this.apiUrl, data);
  }

  exportPlayers(name?: string, club?: string, position?: string): Observable<Blob> {
    let url = `${this.apiUrl}/export?`;
    const params = [];
    if (name) params.push(`long_name=${encodeURIComponent(name)}`);
    if (club) params.push(`club_name=${encodeURIComponent(club)}`);
    if (position) params.push(`player_positions=${encodeURIComponent(position)}`);
    
    if (params.length > 0) {
      url += params.join('&');
    }

    return this.http.get(url, { responseType: 'blob' });
  }

  uploadCsv(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post(`${this.apiUrl}/upload`, formData);
  }
}

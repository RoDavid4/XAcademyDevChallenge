import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import { PlayersService } from '../players/players.service';

@Injectable()
export class IaService {
  private readonly ollamaUrl = 'http://ollama:11434/api/generate';
  private readonly modelName = 'qwen2.5:0.5b';

  constructor(private readonly playersService: PlayersService) {}

  async checkModelStatus() {
    try {
      const res = await fetch('http://ollama:11434/api/tags');
      if (!res.ok) return { installed: false };
      const data = await res.json();
      const installed = data.models?.some(
        (m: any) => m.name === this.modelName,
      );
      return { installed: !!installed };
    } catch (e) {
      return { installed: false };
    }
  }

  async installModel() {
    try {
      const res = await fetch('http://ollama:11434/api/pull', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: this.modelName, stream: false }),
      });
      if (!res.ok) {
        throw new Error('Error pulling model from Ollama');
      }
      return { success: true };
    } catch (e) {
      console.error('Error installing model:', e);
      throw new InternalServerErrorException(
        'No se pudo inicializar el modelo de IA',
      );
    }
  }

  async generateAnalysis(playerId: number) {
    const player = await this.playersService.getPlayerById(playerId);
    if (!player) {
      throw new NotFoundException(`Jugador con ID ${playerId} no encontrado`);
    }

    const timeline = await this.playersService.getPlayerTimeline(
      player.long_name,
    );
    const isGk =
      player.player_positions?.includes('GK') ||
      timeline.some((t: any) => t.is_gk);

    const timelineData = timeline
      .map((t: any) => {
        const v = t.fifa_version;
        const label = v && v > 23 ? `FC${v}` : `FIFA${v}`;

        if (isGk) {
          return `- ${label}: DIV ${t.gk_diving || t.diving}, HAN ${t.gk_handling || t.handling}, KIC ${t.gk_kicking || t.kicking}, REF ${t.gk_reflexes || t.reflexes}, SPD ${t.gk_speed || t.speed}, POS ${t.gk_positioning || t.positioning}`;
        } else {
          return `- ${label}: PAC ${t.pace}, SHO ${t.shooting}, PAS ${t.passing}, DRI ${t.dribbling}, DEF ${t.defending}, PHY ${t.physic || t.physicality}`;
        }
      })
      .join('\n');

    // Anonimizamos el rol para que Alibaba no active sus políticas de privacidad
    const playerType = isGk
      ? 'Guardameta profesional'
      : 'Jugador de campo profesional';

    const prompt = `Format: Technical Statistics Report.
Objective: Summarize the numerical changes of a ${playerType} (${player.age} years old) across different game versions.

Dataset:
${timelineData}

Instructions:
1. Analyze the numerical changes of PAC and PHY (or DIV and REF if GK) between the versions.
2. Analyze the technical changes of SHO, PAS, and DRI (or HAN, KIC, POS if GK) between the versions.
3. Provide a 2-line conclusion about their current physical status based strictly on the data.

Output format (Respond strictly in Spanish, do not include introductions or conclusions outside the headers. Refer to versions as FIFA22, FIFA23, FC24, etc):

### 1. Evolución del Perfil Físico y Ritmo
[Analiza aquí los cambios de velocidad y físico entre las versiones]

### 2. Desarrollo de Habilidades Técnicas
[Analiza aquí las variaciones de las estadísticas técnicas entre las versiones]

### 3. Diagnóstico Técnico y Reconversión
[Escribe aquí el rol recomendado según la tendencia de los datos]`;

    try {
      const response = await fetch(this.ollamaUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: this.modelName,
          prompt: prompt,
          stream: false,
          options: {
            temperature: 0.0,
            top_p: 0.1,
            num_ctx: 2048,
          },
        }),
        signal: AbortSignal.timeout(600000),
      });

      if (!response.ok) {
        throw new Error(
          `Error en la respuesta de Ollama: ${response.statusText}`,
        );
      }

      const data = await response.json();

      // Reinsertamos el nombre real del jugador
      
      const personalizedAnalysis = data.response.replace(
        /el jugador|este jugador/gi,
        player.long_name,
      );

      return { analysis: personalizedAnalysis };
    } catch (error) {
      console.error('Error conectando con Ollama:', error);
      throw new InternalServerErrorException(
        'No se pudo generar el análisis de IA.',
      );
    }
  }
}

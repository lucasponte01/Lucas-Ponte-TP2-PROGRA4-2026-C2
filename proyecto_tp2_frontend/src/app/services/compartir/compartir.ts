import { HttpClient } from "@angular/common/http";
import { Injectable, inject } from "@angular/core";
import { Observable } from "rxjs";
import { CompartidoItem } from "../../interfaces/compartir";
import { environment } from "../../enviroments/environments";

@Injectable({
  providedIn: 'root',
})
export class CompartidosService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.API_URL}/compartidos`;

  compartirPublicacion(publicacionId: string, destinatarioId: string): Observable<any> {
    return this.http.post(this.apiUrl, { publicacionId, destinatarioId });
  }

  obtenerRecibidos(): Observable<CompartidoItem[]> {
    return this.http.get<CompartidoItem[]>(`${this.apiUrl}/recibidos`);
  }
}
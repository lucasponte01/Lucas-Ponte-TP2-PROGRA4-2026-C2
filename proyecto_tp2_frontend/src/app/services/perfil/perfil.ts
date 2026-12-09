import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { environment } from "../../enviroments/environments";
import { UsuarioAdmin } from "../../interfaces/usuarios";

@Injectable({ providedIn: 'root' })
export class Perfilservises {
    private http = inject(HttpClient);
    private visitasUrl = `${environment.API_URL}/visitas-perfil`;

  obtenerUsuarioPorId(id: string) {
    return this.http.get<UsuarioAdmin>(`${this.visitasUrl}/${id}`);
  }

    registrarVisita(perfilId: string, visitanteId: string) {
    return this.http.post(this.visitasUrl, { perfilId, visitanteId });
  }

  obtenerTotalVisitas(perfilId: string) {
    return this.http.get<number>(`${this.visitasUrl}/perfil/${perfilId}/total`);
  }
}
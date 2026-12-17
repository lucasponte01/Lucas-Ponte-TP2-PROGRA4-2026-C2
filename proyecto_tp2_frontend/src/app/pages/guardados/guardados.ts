import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ModalInactividad } from '../../components/ui/modal-inactividad/modal-inactividad';
import { PublicacionesInd } from '../../components/ui/publicaciones-ind/publicaciones-ind';
import { Publicacion } from '../../interfaces/publicaciones';
import { AuthService } from '../../services/authServices';
import { Publicaciones } from '../../services/publi/publicaciones';
import { CompartidosService } from '../../services/compartir/compartir';

@Component({
  imports: [RouterLink, PublicacionesInd, ModalInactividad],
  selector: 'app-guardados',
  styleUrl: './guardados.css',
  templateUrl: './guardados.html',
})
export class Guardados implements OnInit{
  private publiService = inject(Publicaciones);
  private authService = inject(AuthService);
  private compartidosService = inject(CompartidosService);

  publicaciones = signal<Publicacion[]>([]);
  error = signal<string>('');

  ngOnInit(): void {
    this.cargarGuardadas();
  }

  cargarGuardadas() {

    this.error.set('');

    this.publiService.obtenerGuardadas().subscribe({
      next: (data) => {
        this.publicaciones.set(Array.isArray(data) ? data : []);
      
      },
      error: (err) => {
        this.error.set('Error al cargar guardados: ' + (err.error?.message || err.message));
       
      },
    });
  }

  darLike(id: string) {
    const userId = this.authService.obtener_usuario();
    if (!userId) return;

    this.publiService.Like_dislike(id, userId).subscribe({
      next: (publiActualizada: any) => {
        if (publiActualizada && publiActualizada._id) {
          this.publicaciones.update((lista) =>
            lista.map((p) => (p._id === id ? { ...p, ...publiActualizada } : p))
          );
        }
      },
      error: (err) => {
        this.error.set('Error al dar me gusta: ' + (err.error?.message || err.message));
      },
    });
  }

  quitarDeGuardados(id: string) {
    this.publiService.quitarGuardado(id).subscribe({
      next: () => {
        this.publicaciones.update((lista) => lista.filter((p) => p._id !== id));
      },
      error: (err) => {
        this.error.set('Error al quitar de guardados: ' + (err.error?.message || err.message));
      },
    });
  }

  eliminarPublicacion(id: string) {
    const userId = this.authService.obtener_usuario();
    if (!userId) return;

    this.publiService.eliminarPublicacion(id, userId, false).subscribe({
      next: () => {
        this.publicaciones.update((pubs) => pubs.filter((p) => p._id !== id));
      },
      error: (err) => {
        this.error.set(
          'Error al eliminar la publicación: ' + (err.error?.message || err.message)
        );
      },
    });
  }

  usuariosDisponibles = signal<any[]>([]);
  publiACompartir = signal<string | null>(null);
  destinatarioId = signal<string>('');
  enviandoCompartido = signal<boolean>(false);
  msj = signal("");

  abrirModalCompartir(publiId: string) {
    this.destinatarioId.set('');
    this.enviandoCompartido.set(false);
    this.publiACompartir.set(publiId);
    this.msj.set("");

    const miId = this.authService.obtener_usuario();

    
    this.authService.obtener_usuarios().subscribe({
      next: (lista: any[]) => {
        const filtrados = (Array.isArray(lista) ? lista : []).filter(
          (u) => u._id !== miId && u.activo !== false
        );
        this.usuariosDisponibles.set(filtrados);
      },
      error: () => {
      },
    });
  }

  cerrarModalCompartir() {
    this.publiACompartir.set(null);
    this.destinatarioId.set('');
    this.enviandoCompartido.set(false);
    this.msj.set("");
  }

  confirmarCompartir() {
    const publicacionId = this.publiACompartir();
    const destinatarioId = this.destinatarioId();
    this.msj.set("");

    if (!publicacionId || !destinatarioId || this.enviandoCompartido()) {
      return;
    }

    this.enviandoCompartido.set(true);

    this.compartidosService.compartirPublicacion(publicacionId, destinatarioId).subscribe({
      next: (res) => {
        this.enviandoCompartido.set(false);
        setTimeout(() => this.cerrarModalCompartir(), 900);
        this.msj.set("Publicacion compartida")
      },
      error: (err) => {
        this.enviandoCompartido.set(false);
        this.msj.set("Esta publicacion no se pudo compartir")
      },
    });
  }

  cerrarsesion() {
    this.authService.logout();
  }
  
}

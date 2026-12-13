import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ModalInactividad } from '../../components/ui/modal-inactividad/modal-inactividad';
import { PublicacionesInd } from '../../components/ui/publicaciones-ind/publicaciones-ind';
import { Publicacion } from '../../interfaces/publicaciones';
import { AuthService } from '../../services/authServices';
import { Publicaciones } from '../../services/publi/publicaciones';

@Component({
  imports: [RouterLink, PublicacionesInd, ModalInactividad],
  selector: 'app-guardados',
  styleUrl: './guardados.css',
  templateUrl: './guardados.html',
})
export class Guardados implements OnInit{
  private publiService = inject(Publicaciones);
  private authService = inject(AuthService);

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

  cerrarsesion() {
    this.authService.logout();
  }
  
}

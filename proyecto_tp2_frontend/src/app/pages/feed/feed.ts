import { Component, computed, ElementRef, inject, OnInit, signal, ViewChild } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Publicaciones } from '../../services/publi/publicaciones';
import { Publicacion } from '../../interfaces/publicaciones';
import { PublicacionesInd } from '../../components/ui/publicaciones-ind/publicaciones-ind';
import { AuthService } from '../../services/authServices';
import { ModalInactividad } from '../../components/ui/modal-inactividad/modal-inactividad';
import { admin } from '../../services/admin/admin';
import { ResaltarEstadoDirective } from '../../components/ui/directives/resaltarestado';
import { MarcarInactivoDirective } from '../../components/ui/directives/marcainactivo';
import { CompartidosService } from '../../services/compartir/compartir';

@Component({
  imports: [ReactiveFormsModule, RouterLink, PublicacionesInd, ModalInactividad , ResaltarEstadoDirective , MarcarInactivoDirective],
  selector: 'app-feed',
  styleUrl: './feed.css',
  templateUrl: './feed.html',
})
export class Feed implements OnInit{
  @ViewChild('scrollS') scrollS?: ElementRef<HTMLElement>;

  error = signal("");
  publi_services = inject(Publicaciones);
  admin_service =inject(admin)
  private authService = inject(AuthService);
  private compartidosService = inject(CompartidosService);

  publicaciones = signal<Publicacion[]>([]);
  currentSort = signal(''); 
  limit = 3;

  cargandoMas = signal(false);
  hasMore = signal(true);

  vistaActiva = signal<'usuario' | 'admin'>('usuario');
  esAdmin = computed(() => localStorage.getItem('perfil') === 'administrador');

  private observer?: IntersectionObserver;

  ngOnInit(): void {
    const perfil = localStorage.getItem('perfil');
    this.vistaActiva.set(perfil === 'administrador' ? 'admin' : 'usuario');
    this.cargarPublicaciones(true);
    this.configurarObserver();
  }


  ngOnDestroy(): void {
    this.observer?.disconnect();
  }

  private configurarObserver(): void {
    this.observer?.disconnect();

    if (!this.scrollS?.nativeElement) return;

    this.observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        if (visible && this.hasMore() && !this.cargandoMas()) {
          this.cargarPublicaciones(false);
        }
      },
      {
        root: null,
        rootMargin: '200px',
        threshold: 0.1,
      }
    );

    this.observer.observe(this.scrollS.nativeElement);
  }

  cambiarVista(vista: 'usuario' | 'admin') {
    this.vistaActiva.set(vista);
    this.cargarPublicaciones(true);
  }

  cargarPublicaciones(reset = false) {
    if (reset) {
      this.error.set('');
      this.hasMore.set(true);
    } else {
      if (!this.hasMore() || this.cargandoMas()) return;
      this.cargandoMas.set(true);
    }

    const offset = reset ? 0 : this.publicaciones().length;
    const incluirInactivos = this.vistaActiva() === 'admin';

    this.publi_services.obtenerPublicacionesConFiltros(this.limit, offset, this.currentSort(), undefined, incluirInactivos).subscribe({
        next: (data: Publicacion[]) => {
          const lista = Array.isArray(data) ? data : [];

          if (reset) {
            this.publicaciones.set(lista);
          } else {
            this.publicaciones.update((actuales) => {
              const idsExistentes = new Set(actuales.map((p) => p._id));
              const nuevasUnicas = lista.filter((p) => !idsExistentes.has(p._id));
              return [...actuales, ...nuevasUnicas];
            });
          }

          this.hasMore.set(lista.length === this.limit);
          
          this.cargandoMas.set(false);

          queueMicrotask(() => this.configurarObserver());
        },
        error: (err) => {
          this.error.set(
            'Error al obtener las publicaciones: ' + (err.error?.message || err.message)
          );
          this.cargandoMas.set(false);
        },
      });
  }

  cambiarOrden(event: Event) {
    const select = event.target as HTMLSelectElement;
    this.currentSort.set(select.value);
    this.cargarPublicaciones(true);
  }

 darLike(id: string) {
    const userId = this.authService.obtener_usuario();
    if (!userId) {
      this.error.set('Debes iniciar sesión para dar me gusta.');
      return;
    }

    this.publi_services.Like_dislike(id, userId).subscribe({
      next: (publiActualizada: any) => {
        if (publiActualizada && publiActualizada._id) {
          this.publicaciones.update((pubs) =>
            pubs.map((p) => (p._id === id ? { ...p, ...publiActualizada } : p))
          );
        } else {
          this.refrescarCantidadCargada();
        }
      },
      error: (err) => {
        this.error.set(
          'Error al procesar el me gusta: ' + (err.error?.message || err.message)
        );
      },
    });
  }

  eliminarPublicacion(id: string) {
    const userId = this.authService.obtener_usuario();
    if (!userId) return;

    this.publi_services.eliminarPublicacion(id, userId, false).subscribe({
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

  guardar(id: string) {
  const userId = this.authService.obtener_usuario();
  if (!userId) {
    this.error.set('Tenés que iniciar sesión para guardar publicaciones.');
    return;
  }

  const publi = this.publicaciones().find((p) => p._id === id);
  const guardados: any[] = (publi as any)?.guardados || [];

  const yaGuardada = guardados.some((item) => {
    const idGuardado = typeof item === 'string' ? item : item?._id;
    return idGuardado === userId;
  });

  if (yaGuardada) {
    this.publi_services.quitarGuardado(id).subscribe({
      next: (res: any) => {
        this.publicaciones.update((lista) =>
          lista.map((p) => (p._id === id ? { ...p, ...res.publicacion } : p))
        );
      },
      error: (err) => {
        this.error.set('Error al quitar de guardados: ' + (err.error?.message || err.message));
      },
    });
  } else {
    this.publi_services.guardarPublicacion(id).subscribe({
      next: (res: any) => {
        this.publicaciones.update((lista) =>
          lista.map((p) => (p._id === id ? { ...p, ...res.publicacion } : p))
        );
      },
      error: (err) => {
        this.error.set('Error al guardar publicación: ' + (err.error?.message || err.message));
      },
    });
  }
}

  cerrarsesion(){
    this.authService.logout()
  }

  //parte admin 
  baja_publi_admin(id: string) {
    if (!this.esAdmin()) return;
    const userId = this.authService.obtener_usuario() || '';

    this.publi_services.eliminarPublicacion(id, userId, true).subscribe({
      next: () => {
        this.publicaciones.update((pubs) =>
          pubs.map((p) => (p._id === id ? { ...p, activo: false } : p))
        );
      },
      error: (err) => {
        this.error.set(
          'Error al dar de baja la publicación: ' + (err.error?.message || err.message)
        );
      },
    });
  }

  alta_publi_admin(id: string) {
    if (!this.esAdmin()) return;

    this.publi_services.rehabilitarPublicacion(id, true).subscribe({
      next: () => {
        this.publicaciones.update((pubs) =>
          pubs.map((p) => (p._id === id ? { ...p, activo: true } : p))
        );
      },
      error: (err) => {
        this.error.set(
          'Error al dar de alta la publicación: ' + (err.error?.message || err.message)
        );
      },
    });
  }

  private refrescarCantidadCargada() {
    const cantidadActual = Math.max(this.publicaciones().length, this.limit);
    const incluirInactivos = this.vistaActiva() === 'admin';

    this.publi_services.obtenerPublicacionesConFiltros(cantidadActual, 0, this.currentSort(), undefined, incluirInactivos).subscribe({
        next: (data: Publicacion[]) => {
          if (Array.isArray(data)) {
            this.publicaciones.set(data);
          }
        },
      });
  }

  //compartir 
  usuariosDisponibles = signal<any[]>([]);
  publiACompartir = signal<string | null>(null);
  destinatarioId = signal<string>('');
  enviandoCompartido = signal<boolean>(false);
  msj = signal("");

  abrirModalCompartir(publiId: string) {
    this.destinatarioId.set('');
    this.enviandoCompartido.set(false);
    this.publiACompartir.set(publiId);
    this.msj.set("")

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
    this.msj.set("")
  }

  confirmarCompartir() {
    const publicacionId = this.publiACompartir();
    const destinatarioId = this.destinatarioId();
    this.msj.set("")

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
}

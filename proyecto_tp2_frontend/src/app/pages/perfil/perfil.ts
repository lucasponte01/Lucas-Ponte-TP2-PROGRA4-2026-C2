import { Component, computed, inject, signal } from '@angular/core';
import { Publicacion } from '../../interfaces/publicaciones';
import { Publicaciones } from '../../services/publi/publicaciones';
import { AuthService } from '../../services/authServices';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PublicacionesInd } from '../../components/ui/publicaciones-ind/publicaciones-ind';
import { ModalInactividad } from '../../components/ui/modal-inactividad/modal-inactividad';
import { HttpClient } from '@angular/common/http';
import { Perfilservises } from '../../services/perfil/perfil';
import { MarcarInactivoDirective } from '../../components/ui/directives/marcainactivo';
import { ResaltarEstadoDirective } from '../../components/ui/directives/resaltarestado';
import { Feed } from '../feed/feed';
import { CompartidosService } from '../../services/compartir/compartir';

@Component({
  imports: [RouterLink, PublicacionesInd, ModalInactividad , MarcarInactivoDirective , ResaltarEstadoDirective],
  selector: 'app-perfil',
  styleUrl: './perfil.css',
  templateUrl: './perfil.html',
})
export class Perfil {
  error = signal('');
  publicaciones = signal<Publicacion[]>([]);
  private route = inject(ActivatedRoute);
  
  private publiService = inject(Publicaciones);
  private authService = inject(AuthService);
  private perfilService = inject(Perfilservises);
   private compartidosService = inject(CompartidosService);

  userId = this.authService.obtener_usuario();

  nombreUsuario = signal(localStorage.getItem('nombreUsuario') || 'Usuario Bloop');
  emailUsuario = signal(localStorage.getItem('correo') || 'usuario@bloop.com');
  imagenPerfil = signal(localStorage.getItem('imagenPerfil') || '');
  descripcion = signal(localStorage.getItem('descripcionBreve') || '');
  fecha_nacimiento = signal(localStorage.getItem('fechaNacimiento') || '');

  //mi perfil o otro 
  perfilObjetivoId = signal<string | null>(null);
  esPerfilPropio = signal<boolean>(true);

  admin = computed(() => localStorage.getItem('perfil') === 'administrador');

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const idDesdeRuta = params.get('id');
      const Id = idDesdeRuta || this.userId;

      if (!Id) {
        this.error.set('No se encontró el identificador del usuario.');
        return;
      }

      const esPropio = !idDesdeRuta || idDesdeRuta === this.userId;
      this.perfilObjetivoId.set(Id);
      this.esPerfilPropio.set(esPropio);

      this.cargarDatosUsuario(Id, esPropio);
      this.cargarPublicaciones(Id);

      if (!esPropio && this.userId) {
        this.perfilService.registrarVisita(Id, this.userId).subscribe({
          next: (res) => {
            console.log('Visita registrada:', res);
          },
          error: (err) => {
            this.error.set('Error al registrar la visita: ' + (err.error?.message || err.message));
          }
        });
      }
    });
  }

  cargarDatosUsuario(Id: string, esPropio: boolean) {
    if (esPropio) {
      this.nombreUsuario.set(localStorage.getItem('nombreUsuario') || 'Usuario Bloop');
      this.emailUsuario.set(localStorage.getItem('correo') || '');
      this.imagenPerfil.set(localStorage.getItem('imagenPerfil') || '');
      this.descripcion.set(localStorage.getItem('descripcionBreve') || '');
      this.fecha_nacimiento.set(localStorage.getItem('fechaNacimiento') || '');
      return;
    }

    this.perfilService.obtenerUsuarioPorId(Id).subscribe({
      next: (usuario) => {
        this.nombreUsuario.set(usuario.nombreUsuario || 'Usuario');
        this.emailUsuario.set(usuario.correo || '');
        this.imagenPerfil.set(usuario.imagenPerfil || '');
        this.descripcion.set(usuario.descripcionBreve || '');
        this.fecha_nacimiento.set(usuario.fechaNacimiento || '');
      },
      error: (err) => {
        this.error.set('Error al cargar el perfil: ' + (err.error?.message || err.message));
      }
    });
  }

  cargarPublicaciones(Id: string) {
  const esAdmin = localStorage.getItem('perfil') === 'administrador';

  this.publiService.obtenerPublicacionesConFiltros(3, 0, 'fecha', Id, esAdmin).subscribe({
      next: (data: any) => {
        this.publicaciones.set(data);
      },
      error: (err) => {
        this.error.set('Error al cargar publicaciones: ' + (err.error?.message || err.message));
      }
    });
}

   darLike(id: string) {
  const userId = this.authService.obtener_usuario();

  if (!userId) {
    this.error.set("Debes iniciar sesión para dar me gusta.");
    return;
  }

  this.publiService.Like_dislike(id, userId).subscribe({
    next: () => {
      const Id = this.perfilObjetivoId() || userId;
      this.cargarPublicaciones(Id);
    }, 
    error: (error) => {
      this.error.set("Error al procesar el me gusta: " + (error.error?.message || error.message));
    }
  });
}
  
  eliminarPublicacion(id: string) {
    if (!this.userId) return;
    const esAdmin = localStorage.getItem('perfil') === 'administrador';
    this.publiService.eliminarPublicacion(id, this.userId, esAdmin).subscribe({
      next: () => {
       
        this.publicaciones.update(pubs => pubs.filter(p => p._id !== id));
      },
      error: (error) => {
        this.error.set("Error al eliminar la publicación: " + (error.error?.message || error.message));
      }
    });
  }

  baja_publi_admin(id: string) {
    if (!this.admin()) return;
    const userId = this.authService.obtener_usuario() || '';

    this.publiService.eliminarPublicacion(id, userId, true).subscribe({
      next: () => {
        const targetId = this.perfilObjetivoId() || this.userId;
        if (targetId) {
          this.cargarPublicaciones(targetId);
        }
      },
      error: (error) => {
        this.error.set('Error al dar de baja la publicación: ' + (error.error?.message || error.message));
      },
    });
  }

  alta_publi_admin(id: string) {
    if (!this.admin()) return;

    this.publiService.rehabilitarPublicacion(id, true).subscribe({
      next: () => {
        const targetId = this.perfilObjetivoId() || this.userId;
        if (targetId) {
          this.cargarPublicaciones(targetId);
        }
      },
      error: (error) => {
        this.error.set('Error al dar de alta la publicación: ' + (error.error?.message || error.message));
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
      this.publiService.quitarGuardado(id).subscribe({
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
      this.publiService.guardarPublicacion(id).subscribe({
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
  //compartir
  usuariosDisponibles = signal<any[]>([]);
  publiACompartir = signal<string | null>(null);
  destinatarioId = signal<string>('');
  enviandoCompartido = signal<boolean>(false);
  msj = signal("")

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

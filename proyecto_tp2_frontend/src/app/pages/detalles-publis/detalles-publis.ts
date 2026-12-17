import { CommonModule, DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Publicaciones } from '../../services/publi/publicaciones';
import { AuthService } from '../../services/authServices';
import { comentariosServices } from '../../services/comentarios/comentariosService';
import { Publicacion } from '../../interfaces/publicaciones';
import { CampoTextarea } from '../../components/ui/campo-textarea/campo-textarea';
import { ErrorRequerido } from '../../components/ui/error-requerido/error-requerido';
import { ErrorMaxlenght } from '../../components/ui/error-maxlenght/error-maxlenght';
import { ModalInactividad } from '../../components/ui/modal-inactividad/modal-inactividad';
import { TiempoRelativoPipe } from '../../components/ui/pipe/tiempo-relativo-pipe';
import { ArrobaNombrePipe } from '../../components/ui/pipe/arroba-nombre-pipe';
import { CompartidosService } from '../../services/compartir/compartir';
import { SoloAdmin } from '../../components/ui/directives/solo-admin';

@Component({
  imports: [ SoloAdmin,TiempoRelativoPipe , ReactiveFormsModule, RouterLink, DatePipe, CampoTextarea, ErrorRequerido, ErrorMaxlenght, CommonModule, ModalInactividad , ArrobaNombrePipe],
  selector: 'app-detalles-publis',
  styleUrl: './detalles-publis.css',
  templateUrl: './detalles-publis.html',
})
export class DetallesPublis {
  private route = inject(ActivatedRoute);
  private publiService = inject(Publicaciones);
  private comentariosService = inject(comentariosServices);
  private authService = inject(AuthService);
  private router = inject(Router);
  private compartidosService = inject(CompartidosService);
  
  error = signal('');

  id_publis = ""
  publicacion = signal<Publicacion | null>(null);
  comentarios = signal<any[]>([]);

  limit = 5;
  offset = 0;
  hasMoreComentarios = signal(true);
  

  comentarioEditandoId: string | null = null;
  textoEditado = '';

  usuariosDisponibles = signal<any[]>([]);
  publiACompartir = signal<string | null>(null);
  destinatarioId = signal<string>('');
  enviandoCompartido = signal<boolean>(false);
  msj = signal("");

  get dioLike(): boolean {
    const userId = this.authService.obtener_usuario();
    const likes = this.publicacion()?.likes;
    if (!userId || !Array.isArray(likes)) return false;

    return likes.some((item: any) => {
      const id = typeof item === 'string' ? item : item?._id ?? item?.toString?.();
      return id?.toString() === userId.toString();
    });
  }

  get estaGuardada(): boolean {
    const userId = this.authService.obtener_usuario();
    const guardados = (this.publicacion() as any)?.guardados;
    if (!userId || !Array.isArray(guardados)) return false;

    return guardados.some((item: any) => {
      const id = typeof item === 'string' ? item : item?._id ?? item?.toString?.();
      return id?.toString() === userId.toString();
    });
  }

  ngOnInit(): void {
    this.id_publis = this.route.snapshot.paramMap.get('id') || '';
    if (this.id_publis) {
      this.cargarDetallePublicacion();
      this.cargarComentarios();
    }
  }

  comentario_Form = new FormGroup({
    mensaje: new FormControl<string>('', {nonNullable: true, validators: [Validators.required, Validators.maxLength(300)], }),
  });


  cargarDetallePublicacion() {
    this.publiService.obtenerPublicaciones_por_id(this.id_publis).subscribe({
      next: (data) => this.publicacion.set(data),
      error: (err) => this.error.set('Error al cargar la publicación.')
    });
  }

  cargarComentarios() {
    this.offset = 0;
    this.comentariosService.obtenerComentarios(this.id_publis, this.limit, this.offset).subscribe({
      next: (nuevosComentarios: any[]) => {
        
        this.comentarios.set(nuevosComentarios);
        
        
        if (nuevosComentarios.length < this.limit) {
          this.hasMoreComentarios.set(false);
        }
      },
      error: (err) => this.error.set('Error al cargar comentarios.')
    });
  }

  cargarMasComentarios() {
    this.offset += this.limit;
    this.comentariosService.obtenerComentarios(this.id_publis, this.limit, this.offset).subscribe({
      next: (nuevos: any[]) => {
        
        this.comentarios.update(actuales => [...actuales, ...nuevos]);
        
        if (nuevos.length < this.limit) {
          this.hasMoreComentarios.set(false);
        }
      }
    });
  }

  enviarComentario() {
    const mensaje = this.comentario_Form.controls.mensaje.value;
    const userId = this.authService.obtener_usuario();

    if (!userId) {
      this.error.set('Debes iniciar sesión para comentar.');
      return;
    }

    this.comentariosService.agregarComentario(this.id_publis, mensaje, userId).subscribe({
      next: (nuevoComentario) => {
       
        this.comentarios.update(actuales => [nuevoComentario, ...actuales]);
        this.comentario_Form.reset();
      },
      error: (err) => this.error.set('Error al publicar el comentario.')
    });
  }

  iniciarEdicion(comentario: any) {
    this.comentarioEditandoId = comentario._id;
    this.textoEditado = comentario.mensaje;
  }

  guardarEdicion(comentarioId: string) {

    this.comentariosService.actualizarComentario(comentarioId, this.textoEditado).subscribe({
      next: (comentarioActualizado) => {
        
        this.comentarios.update(comentarios => 
        comentarios.map(c => c._id === comentarioId ? comentarioActualizado : c)
      );
        this.comentarioEditandoId = null; 
      },
      error: (err) => this.error.set('Error al actualizar el comentario.')
    });
  }

  cancelarEdicion() {
    this.comentarioEditandoId = null;
    this.textoEditado = '';
  }

  cerrarsesion(){
    this.authService.logout()
  }

  //logica de publi
  darLike() {
    const id = this.publicacion()?._id || this.id_publis;
    const userId = this.authService.obtener_usuario();
    if (!id) return;
    if (!userId) {
      this.error.set('Debés iniciar sesión para dar me gusta.');
      return;
    }

    this.publiService.Like_dislike(id, userId).subscribe({
      next: (publiActualizada: any) => {
        if (publiActualizada && publiActualizada._id) {
          this.publicacion.update((actual) => (actual ? { ...actual, ...publiActualizada } : publiActualizada));
        } else {
          this.cargarDetallePublicacion();
        }
      },
      error: (err) => {
        this.error.set('Error al procesar el me gusta: ' + (err.error?.message || err.message));
      },
    });
  }

  guardar() {
    const id = this.publicacion()?._id || this.id_publis;
    const userId = this.authService.obtener_usuario();
    if (!id) return;
    if (!userId) {
      this.error.set('Tenés que iniciar sesión para guardar publicaciones.');
      return;
    }

    const peticion = this.estaGuardada
      ? this.publiService.quitarGuardado(id)
      : this.publiService.guardarPublicacion(id);

    peticion.subscribe({
      next: (res: any) => {
        if (res?.publicacion) {
          this.publicacion.update((actual) => (actual ? { ...actual, ...res.publicacion } : res.publicacion));
        } else {
          this.cargarDetallePublicacion();
        }
      },
      error: (err) => {
        this.error.set('Error al actualizar guardados: ' + (err.error?.message || err.message));
      },
    });
  }

  eliminarPublicacion() {
    const id = this.publicacion()?._id || this.id_publis;
    const userId = this.authService.obtener_usuario();
    if (!id || !userId) return;

    const esAdmin = localStorage.getItem('perfil') === 'administrador';

    this.publiService.eliminarPublicacion(id, userId, esAdmin).subscribe({
      next: () => {
        this.router.navigateByUrl('/feed');
      },
      error: (err) => {
        this.error.set('Error al eliminar la publicación: ' + (err.error?.message || err.message));
      },
    });
  }

  abrirModalCompartir() {
    const id = this.publicacion()?._id || this.id_publis;
    if (!id) return;

    this.destinatarioId.set('');
    this.enviandoCompartido.set(false);
    this.publiACompartir.set(id);
    this.msj.set("");

    const miId = this.authService.obtener_usuario();

    this.authService.obtener_usuarios().subscribe({
      next: (lista: any[]) => {
        const filtrados = (Array.isArray(lista) ? lista : []).filter(
          (u) => u._id !== miId && u.activo !== false
        );
        this.usuariosDisponibles.set(filtrados);
      },
      error: (err) => {
        this.error.set('No se pudieron cargar los usuarios: ' + (err.error?.message || err.message));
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
      next: () => {
        this.enviandoCompartido.set(false);
        setTimeout(() => this.cerrarModalCompartir(), 600);
        this.msj.set("Publicacion compartida")
      },
      error: (err) => {
        this.enviandoCompartido.set(false);
        this.error.set('Error al compartir la publicación: ' + (err.error?.message || err.message));
        this.msj.set("Esta publicacion no se pudo compartir")
      },
    });
  }
}


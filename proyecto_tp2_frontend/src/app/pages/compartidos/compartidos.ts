import { Component, inject, signal } from '@angular/core';
import { CompartidosService } from '../../services/compartir/compartir';
import { CompartidoItem } from '../../interfaces/compartir';
import { ModalInactividad } from '../../components/ui/modal-inactividad/modal-inactividad';
import { AuthService } from '../../services/authServices';
import { RouterLink } from '@angular/router';

@Component({
  imports: [ModalInactividad , RouterLink],
  selector: 'app-compartidos',
  styleUrl: './compartidos.css',
  templateUrl: './compartidos.html',
})
export class Compartidos {
  private compartidosService = inject(CompartidosService);
  private authService = inject(AuthService);

  compartidos = signal<CompartidoItem[]>([]);
  error = signal('');

  ngOnInit(): void {
    this.compartidosService.obtenerRecibidos().subscribe({
      next: (data) => {
        this.compartidos.set(Array.isArray(data) ? data : []);
      },
      error: (err) => {
        this.error.set(
          'Error al cargar compartidos: ' + (err.error?.message || err.message)
        );
      },
    });
  }

  cerrarsesion(){
    this.authService.logout()
  }
}

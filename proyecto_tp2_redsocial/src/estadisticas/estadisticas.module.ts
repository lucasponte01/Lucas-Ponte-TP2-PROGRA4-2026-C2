import { Module } from '@nestjs/common';
import { EstadisticasService } from './estadisticas.service.js';
import { EstadisticasController } from './estadisticas.controller.js';
import { MongooseModule } from '@nestjs/mongoose';
import { Publicacione } from '../publicaciones/entities/publicacione.entity.js';
import { Comentario, ComentarioSchema } from '../comentarios/entities/comentario.entity.js';
import { Ingreso, IngresoSchema } from '../ingresos/entities/ingreso.entity.js';
import { VisitaPerfilSchema, VisitasPerfil } from '../visitas-perfil/entities/visitas-perfil.entity.js';
import { UsuariosModule } from '../usuarios/usuarios.module.js';

@Module({
  imports: [MongooseModule.forFeature([
      { name: Publicacione.name, schema: Publicacione },
      { name: Comentario.name, schema: ComentarioSchema },
      { name:Ingreso.name , schema:IngresoSchema},
      { name: VisitasPerfil.name, schema: VisitaPerfilSchema }
    ]),UsuariosModule,],
  controllers: [EstadisticasController],
  providers: [EstadisticasService],
})
export class EstadisticasModule {}

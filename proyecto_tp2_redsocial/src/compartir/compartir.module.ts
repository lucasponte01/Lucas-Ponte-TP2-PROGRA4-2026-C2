import { Module } from '@nestjs/common';
import { CompartirService } from './compartir.service.js';
import { CompartirController } from './compartir.controller.js';
import { MongooseModule } from '@nestjs/mongoose';
import { Publicacione } from '../publicaciones/entities/publicacione.entity.js';
import { Usuario } from '../usuarios/entities/usuario.entity.js';
import { UsuariosModule } from '../usuarios/usuarios.module.js';
import { CompartidoSchema, Compartir } from './entities/compartir.entity.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Compartir.name, schema: CompartidoSchema },
      { name: Publicacione.name, schema: Publicacione },
      { name: Usuario.name, schema: Usuario },
    ]),
    UsuariosModule,
  ],
  controllers: [CompartirController],
  providers: [CompartirService],
})
export class CompartirModule {}

import { Module } from '@nestjs/common';
import { PublicacionesService } from './publicaciones.service.js';
import { PublicacionesController } from './publicaciones.controller.js';
import { Publicacione, PubliSchema } from './entities/publicacione.entity.js';
import { MongooseModule } from '@nestjs/mongoose';
import { CloudinaryService } from '../auth/cloudinary-service.js';
import { Usuario, UserSchema } from '../usuarios/entities/usuario.entity.js';
import { CompartidoSchema, Compartir } from '../compartir/entities/compartir.entity.js';

@Module({
  imports: [MongooseModule.forFeature([
    { name: Publicacione.name, schema: PubliSchema },
    { name: Usuario.name, schema: UserSchema },
    { name: Compartir.name, schema: CompartidoSchema }
  ])],
  controllers: [PublicacionesController],
  providers: [PublicacionesService , CloudinaryService],
})
export class PublicacionesModule {}

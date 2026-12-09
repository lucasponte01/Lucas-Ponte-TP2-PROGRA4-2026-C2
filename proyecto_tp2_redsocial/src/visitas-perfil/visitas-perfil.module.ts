import { forwardRef, Module } from '@nestjs/common';
import { VisitasPerfilService } from './visitas-perfil.service.js';
import { VisitasPerfilController } from './visitas-perfil.controller.js';
import { MongooseModule } from '@nestjs/mongoose';
import { VisitaPerfilSchema, VisitasPerfil } from './entities/visitas-perfil.entity.js';
import { UserSchema, Usuario } from '../usuarios/entities/usuario.entity.js';
import { Publicacione, PubliSchema } from '../publicaciones/entities/publicacione.entity.js';
import { UsuariosModule } from '../usuarios/usuarios.module.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: VisitasPerfil.name, schema: VisitaPerfilSchema },
      { name: Usuario.name, schema: UserSchema },
      { name: Publicacione.name, schema: PubliSchema },
      
    ]),forwardRef(() => UsuariosModule),
  ],
  controllers: [VisitasPerfilController],
  providers: [VisitasPerfilService],
  exports: [VisitasPerfilService, MongooseModule],
})
export class VisitasPerfilModule {}

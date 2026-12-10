import { forwardRef, Module } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { AuthController } from './auth.controller.js';
import { UsuariosModule } from '../usuarios/usuarios.module.js';
import { CloudinaryService } from '../auth/cloudinary-service.js';
import { IngresosModule } from '../ingresos/ingresos.module.js';
import { MongooseModule } from '@nestjs/mongoose';
import { UserSchema, Usuario } from '../usuarios/entities/usuario.entity.js';
import { Ingreso, IngresoSchema } from '../ingresos/entities/ingreso.entity.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Usuario.name, schema: UserSchema },
      { name: Ingreso.name, schema: IngresoSchema },
    ]),
  ],
  controllers: [AuthController],
  providers: [AuthService, CloudinaryService],
  exports: [AuthService],
})
export class AuthModule {}

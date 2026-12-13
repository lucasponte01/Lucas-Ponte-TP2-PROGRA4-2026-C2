import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as jwt from 'jsonwebtoken';
import { Usuario } from '../usuarios/entities/usuario.entity.js';

@Injectable()
export class TokenGuard implements CanActivate {
  constructor(
    @InjectModel(Usuario.name) private usuarioModel: Model<Usuario>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Token no proporcionado');
    }

    const token = authHeader.split(' ')[1];
    const clave = process.env.JWT_SECRET || 'clave_secreta_por_defecto';

    try {
      const valido: any = jwt.verify(token, clave);
      const nombreUsuario = valido.user;

      
      const usuarioDB = await this.usuarioModel.findOne({ nombreUsuario }).exec();
      if (!usuarioDB || usuarioDB.activo === false) {
        throw new UnauthorizedException('Tu cuenta ha sido dada de baja.');
      }

      req.user = {
        nombreUsuario: usuarioDB.nombreUsuario,
        userId: usuarioDB._id.toString(),
        perfil: usuarioDB.perfil,
      };

      return true;
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new UnauthorizedException('Token inválido o expirado');
    }
  }
}
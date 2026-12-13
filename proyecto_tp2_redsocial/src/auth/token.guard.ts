import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import jwt from 'jsonwebtoken';
import { Usuario } from '../usuarios/entities/usuario.entity.js';

@Injectable()
export class TokenGuard implements CanActivate {
  constructor(
    @InjectModel(Usuario.name) private readonly usuarioModel: Model<Usuario>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const authHeader: string | undefined = req.headers.authorization;

    if (!authHeader || !authHeader.toLowerCase().startsWith('bearer ')) {
      throw new UnauthorizedException('Token no proporcionado');
    }

    const token = authHeader.slice(7).trim();
    const clave = process.env.JWT_SECRET || 'clave_secreta_por_defecto';

    try {
      const valido: any = jwt.verify(token, clave);
      const nombreUsuario = valido.user;

      if (!nombreUsuario) {
        throw new UnauthorizedException('Token sin usuario válido');
      }

      const usuarioDB = await this.usuarioModel.findOne({ nombreUsuario }).select('nombreUsuario perfil activo').exec();

      if (!usuarioDB || usuarioDB.activo === false) {
        throw new UnauthorizedException('Usuario deshabilitado o inexistente');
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
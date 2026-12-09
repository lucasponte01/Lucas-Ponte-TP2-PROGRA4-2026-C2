import { Injectable } from '@nestjs/common';
import { CreateVisitasPerfilDto } from './dto/create-visitas-perfil.dto.js';
import { UpdateVisitasPerfilDto } from './dto/update-visitas-perfil.dto.js';
import { Model, Types } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { VisitasPerfil } from './entities/visitas-perfil.entity.js';

@Injectable()
export class VisitasPerfilService {
  constructor(
    @InjectModel(VisitasPerfil.name)
    private readonly visitaModel: Model<VisitasPerfil>,
  ) {}
  async create(createVisitasPerfilDto: CreateVisitasPerfilDto) {
      if (!createVisitasPerfilDto.visitanteId) {
        return { registrada: false, motivo: 'sin_visitante' };
      }

      
      if (createVisitasPerfilDto.visitanteId.toString() === createVisitasPerfilDto.perfilId.toString()) {
        return { registrada: false, motivo: 'mismo_usuario' };
      }

      const visita = await this.visitaModel.create({
        perfilId: new Types.ObjectId(createVisitasPerfilDto.perfilId),
        visitanteId: new Types.ObjectId(createVisitasPerfilDto.visitanteId),
      });

      return { registrada: true, visita };
    }

    async contarVisitasPorPerfil(perfilId: string) {
      if (!Types.ObjectId.isValid(perfilId)) {
        return 0;
      }

      return this.visitaModel.countDocuments({
        perfilId: new Types.ObjectId(perfilId),
        $expr: { $ne: ['$perfilId', '$visitanteId'] },
      });
    }
  

  findAll() {
    return `This action returns all visitasPerfil`;
  }

  findOne(id: number) {
    return `This action returns a #${id} visitasPerfil`;
  }

  update(id: number, updateVisitasPerfilDto: UpdateVisitasPerfilDto) {
    return `This action updates a #${id} visitasPerfil`;
  }

  remove(id: number) {
    return `This action removes a #${id} visitasPerfil`;
  }
}

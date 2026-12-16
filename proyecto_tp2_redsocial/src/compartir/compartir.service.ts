import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateCompartirDto } from './dto/create-compartir.dto.js';
import { UpdateCompartirDto } from './dto/update-compartir.dto.js';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Publicacione } from '../publicaciones/entities/publicacione.entity.js';
import { Usuario } from '../usuarios/entities/usuario.entity.js';
import { Compartir } from './entities/compartir.entity.js';

@Injectable()
export class CompartirService {
  constructor(
    @InjectModel(Compartir.name)
    private readonly compartidoModel: Model<Compartir>,
    @InjectModel(Publicacione.name)
    private readonly publiModel: Model<Publicacione>,
    @InjectModel(Usuario.name)
    private readonly usuarioModel: Model<Usuario>,
  ) {}

  async compartir(remitenteId: string, dto: CreateCompartirDto) {
    const { publicacionId, destinatarioId } = dto;

    if (remitenteId === destinatarioId) {
      throw new BadRequestException('No podés compartirte una publicación a vos mismo');
    }

    const [publicacion, destinatario] = await Promise.all([
      this.publiModel.findById(publicacionId).exec(),
      this.usuarioModel.findById(destinatarioId).select('nombreUsuario activo').exec(),
    ]);

    if (!publicacion || publicacion.activo === false) {
      throw new NotFoundException('La publicación no existe o está dada de baja');
    }

    if (!destinatario || destinatario.activo === false) {
      throw new NotFoundException('El usuario destinatario no existe o está inactivo');
    }

    const nuevo = await this.compartidoModel.create({
      publicacion: new Types.ObjectId(publicacionId),
      remitente: new Types.ObjectId(remitenteId),
      destinatario: new Types.ObjectId(destinatarioId),
    });

    await nuevo.populate([
      { path: 'publicacion', populate: { path: 'usuario', select: 'nombreUsuario' } },
      { path: 'remitente', select: 'nombreUsuario imagenPerfil' },
      { path: 'destinatario', select: 'nombreUsuario imagenPerfil' },
    ]);

    return {
      message: `Publicación compartida con @${destinatario.nombreUsuario}`,
      compartido: nuevo,
    };
  }

  async listarRecibidos(usuarioId: string) {
    const items = await this.compartidoModel
      .find({ destinatario: new Types.ObjectId(usuarioId) })
      .populate({
        path: 'publicacion',
        populate: { path: 'usuario', select: 'nombreUsuario' },
      })
      .populate('remitente', 'nombreUsuario imagenPerfil')
      .sort({ createdAt: -1 })
      .exec();

    // Filtramos por si alguna publicación referenciada fue dada de baja
    return items.filter(
      (item) => item.publicacion && (item.publicacion as any).activo !== false,
    );
  }

  create(createCompartirDto: CreateCompartirDto) {
    return 'This action adds a new compartir';
  }

  findAll() {
    return `This action returns all compartir`;
  }

  findOne(id: number) {
    return `This action returns a #${id} compartir`;
  }

  update(id: number, updateCompartirDto: UpdateCompartirDto) {
    return `This action updates a #${id} compartir`;
  }

  remove(id: number) {
    return `This action removes a #${id} compartir`;
  }
}

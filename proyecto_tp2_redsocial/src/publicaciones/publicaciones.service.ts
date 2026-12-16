import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { CreatePublicacioneDto } from './dto/create-publicacione.dto.js';
import { UpdatePublicacioneDto } from './dto/update-publicacione.dto.js';
import { InjectModel } from '@nestjs/mongoose';
import { Publicacione } from './entities/publicacione.entity.js';
import { Model, Types } from 'mongoose';
import { CloudinaryService } from '../auth/cloudinary-service.js';
import { Usuario } from '../usuarios/entities/usuario.entity.js';
import { Compartir } from '../compartir/entities/compartir.entity.js';

@Injectable()
export class PublicacionesService {
  constructor(
  @InjectModel(Publicacione.name) private publiModel: Model<Publicacione>,
  @InjectModel(Usuario.name) private usuarioModel: Model<Usuario>,
  @InjectModel(Compartir.name) private compartirModel: Model<Compartir>,
  private readonly cloudinaryService: CloudinaryService,
) {}

  async create(createPublicacioneDto: CreatePublicacioneDto , file?: Express.Multer.File , userId?: string) {
    const { titulo, mensaje } = createPublicacioneDto;
    
    let imagen_url = '';
    if (file) {
      imagen_url = await this.cloudinaryService.subirArchivo(file , 'Publicaciones');
    }

    const nuevaPubli = new this.publiModel({
      titulo,
      mensaje,
      imagen: imagen_url,
      usuario: userId ? new Types.ObjectId(userId) : null,
    });
    

    return nuevaPubli.save();
  }

  async findAll(params: {
    limit?: string;
    offset?: string;
    sort?: string;
    userId?: string;
    incluirInactivos?: string;
  }) {
    const limitNum = params.limit ? parseInt(params.limit, 10) : 10;
    const offsetNum = params.offset ? parseInt(params.offset, 10) : 0;

    const filtro: any = {};
    if (params.incluirInactivos !== 'true') {
      filtro.activo = { $ne: false };
    }

    if (params.userId) {
      filtro.usuario = new Types.ObjectId(params.userId);
    }

    const publicaciones = await this.publiModel.find(filtro).populate('usuario', 'nombreUsuario').sort({ createdAt: -1 }).exec();

    let sortCriteria: any = { createdAt: -1 };

    if (params.sort === 'likes') {
      sortCriteria = { likesCount: -1, createdAt: -1 };
    } else if (params.sort === 'guardados') {
      sortCriteria = { guardadosCount: -1, createdAt: -1 };
    } else if (params.sort === 'fecha_asc') {
      sortCriteria = { createdAt: 1 };
    } else if (params.sort === 'compartir') {
      const conteos = await this.compartirModel
        .aggregate([
          {
            $group: {
              _id: '$publicacion',
              totalCompartidos: { $sum: 1 },
            },
          },
        ]).exec();

      const mapaCompartidos = new Map<string, number>();
      for (const item of conteos) {
        if (item?._id) {
          mapaCompartidos.set(item._id.toString(), item.totalCompartidos || 0);
        }
      }

      publicaciones.sort((a: any, b: any) => {
        const countA = mapaCompartidos.get(a._id.toString()) ?? 0;
        const countB = mapaCompartidos.get(b._id.toString()) ?? 0;

        if (countB !== countA) {
          return countB - countA;
        }

        const fechaA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const fechaB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return fechaB - fechaA;
      });

      return publicaciones.slice(offsetNum, offsetNum + limitNum);
    }

    return this.publiModel.find(filtro).populate('usuario', 'nombreUsuario').sort(sortCriteria).skip(offsetNum).limit(limitNum).exec();
  }

  private async buscarUsuarioYPublicacion(publiId: string, nombreUsuario: string) {
    if (!Types.ObjectId.isValid(publiId)) {
      throw new BadRequestException('ID de publicación no válido');
    }

    const [usuario, publicacion] = await Promise.all([
      this.usuarioModel.findOne({ nombreUsuario }).exec(),
      this.publiModel.findById(publiId).exec(),
    ]);

    if (!usuario) {
      throw new NotFoundException('Usuario no encontrado');
    }
    if (!publicacion) {
      throw new NotFoundException('Publicación no encontrada');
    }

    return { usuario, publicacion };
  }

  async guardarPublicacion(publiId: string, nombreUsuario: string) {
    const { usuario, publicacion } = await this.buscarUsuarioYPublicacion(publiId, nombreUsuario);

    if (!publicacion.guardados) {
      publicacion.guardados = [];
    }

    const yaGuardada = publicacion.guardados.some(
      (id) => id.toString() === usuario._id.toString(),
    );

    if (!yaGuardada) {
      publicacion.guardados.push(usuario._id as Types.ObjectId);
      publicacion.guardadosCount = publicacion.guardados.length;
      await publicacion.save();
    }

    await publicacion.populate('usuario', 'nombreUsuario');

    return {
      guardada: true,
      guardadosCount: publicacion.guardadosCount,
      publicacion,
    };
  }

  async quitarGuardado(publiId: string, nombreUsuario: string) {
    const { usuario, publicacion } = await this.buscarUsuarioYPublicacion(publiId, nombreUsuario);

    if (!publicacion.guardados) {
      publicacion.guardados = [];
    }

    publicacion.guardados = publicacion.guardados.filter(
      (id) => id.toString() !== usuario._id.toString(),
    );
    publicacion.guardadosCount = publicacion.guardados.length;
    await publicacion.save();

    await publicacion.populate('usuario', 'nombreUsuario');

    return {
      guardada: false,
      guardadosCount: publicacion.guardadosCount,
      publicacion,
    };
  }

  async obtenerGuardadas(nombreUsuario: string) {
    const usuario = await this.usuarioModel.findOne({ nombreUsuario }).exec();
    if (!usuario) {
      throw new NotFoundException('Usuario no encontrado');
    }

    return this.publiModel.find({
        guardados: usuario._id,
        activo: { $ne: false },
      }).populate('usuario', 'nombreUsuario').sort({ createdAt: -1, _id: -1 }).exec();
  }

  async Like(publiId: string, userId: string) {
      if (!userId) {
        throw new BadRequestException('Usuario no válido o no autenticado');
      }

      const publicacion = await this.publiModel.findById(publiId);
      if (!publicacion) {
        throw new NotFoundException('Publicación no encontrada');
      }

      if (!publicacion.likes) {
        publicacion.likes = [];
      }

      const index = publicacion.likes.findIndex((id) => id.toString() === userId.toString());

      if (index !== -1) {
        publicacion.likes.splice(index, 1);
      } else {
        publicacion.likes.push(new Types.ObjectId(userId));
      }

      publicacion.likesCount = publicacion.likes.length;
      await publicacion.save();
      return publicacion.populate('usuario', 'nombreUsuario');
    }

  async bajaLogica(publiId: string, userId: string, esAdmin: boolean) {
    const publicacion = await this.publiModel.findById(publiId);
    if (!publicacion) {
      throw new NotFoundException('Publicación no encontrada');
    }

    
    const esCreador = publicacion.usuario && publicacion.usuario.toString() === userId;
    if (!esCreador && !esAdmin) {
      throw new ForbiddenException('No tenés permisos para eliminar esta publicación');
    }

   
    publicacion.activo = false;
    return publicacion.save();
  }

    async altaLogica(publiId: string, esAdmin: boolean) {
    if (!esAdmin) {
      throw new ForbiddenException('Solo un administrador puede rehabilitar publicaciones');
    }

    const publicacion = await this.publiModel.findById(publiId);
    if (!publicacion) {
      throw new NotFoundException('Publicación no encontrada');
    }

    publicacion.activo = true;
    return publicacion.save();
  }

  findOne(id: string) {
    return this.publiModel.findById(id).populate('usuario', 'nombreUsuario');
  }

  update(id: string, updatePublicacioneDto: UpdatePublicacioneDto) {
    return this.publiModel.findByIdAndUpdate(id, updatePublicacioneDto, { new: true });
  }

  remove(Id: string, userId: string, esAdmin: boolean) {
    return this.bajaLogica(Id, userId, esAdmin);
  }
}

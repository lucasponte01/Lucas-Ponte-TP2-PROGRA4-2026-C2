import { Controller, Get, Post, Body, Patch, Param, Delete, BadRequestException, NotFoundException, Query, UseGuards } from '@nestjs/common';
import { VisitasPerfilService } from './visitas-perfil.service.js';
import { CreateVisitasPerfilDto } from './dto/create-visitas-perfil.dto.js';
import { UpdateVisitasPerfilDto } from './dto/update-visitas-perfil.dto.js';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { UsuariosService } from '../usuarios/usuarios.service.js';
import { PublicacionesService } from '../publicaciones/publicaciones.service.js';
import { Publicacione } from '../publicaciones/entities/publicacione.entity.js';
import { Usuario } from '../usuarios/entities/usuario.entity.js';
import { TokenGuard } from '../auth/token.guard.js';


@Controller('visitas-perfil')
@UseGuards(TokenGuard)
export class VisitasPerfilController {
  constructor(
    private readonly visitasPerfilService: VisitasPerfilService,
    private readonly usuariosService: UsuariosService,
    @InjectModel(Usuario.name) private readonly usuarioModel: Model<Usuario>,
    @InjectModel(Publicacione.name) private readonly publicacionModel: Model<Publicacione>,
  ) {}

  @Post()
  create(@Body() createDto: CreateVisitasPerfilDto) {
    return this.visitasPerfilService.create(createDto);
  }

  @Get()
  findAll() {
    return this.visitasPerfilService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.usuariosService.findOne(id);
  }

  @Get('perfil/:perfilId/total')
  totalPorPerfil(@Param('perfilId') perfilId: string) {
    return this.visitasPerfilService.contarVisitasPorPerfil(perfilId);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateVisitasPerfilDto: UpdateVisitasPerfilDto) {
    return this.visitasPerfilService.update(+id, updateVisitasPerfilDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.visitasPerfilService.remove(+id);
  }
}

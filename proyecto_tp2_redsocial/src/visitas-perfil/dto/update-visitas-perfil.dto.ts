import { PartialType } from '@nestjs/mapped-types';
import { CreateVisitasPerfilDto } from './create-visitas-perfil.dto.js';

export class UpdateVisitasPerfilDto extends PartialType(CreateVisitasPerfilDto) {}

import { PartialType } from '@nestjs/mapped-types';
import { CreateCompartirDto } from './create-compartir.dto.js';

export class UpdateCompartirDto extends PartialType(CreateCompartirDto) {}

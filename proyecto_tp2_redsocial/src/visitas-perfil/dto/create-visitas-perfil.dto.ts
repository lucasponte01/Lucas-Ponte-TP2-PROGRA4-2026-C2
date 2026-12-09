import { IsMongoId, IsNotEmpty, IsOptional } from 'class-validator';

export class CreateVisitasPerfilDto {
  @IsNotEmpty()
  @IsMongoId()
  perfilId: string;

  @IsOptional()
  @IsMongoId()
  visitanteId?: string;
}
import { IsMongoId, IsNotEmpty } from "class-validator";

export class CreateCompartirDto {
    @IsMongoId({ message: 'publicacionId debe ser un ObjectId válido' })
    @IsNotEmpty()
    publicacionId: string;

    @IsMongoId({ message: 'destinatarioId debe ser un ObjectId válido' })
    @IsNotEmpty()
    destinatarioId: string;
}

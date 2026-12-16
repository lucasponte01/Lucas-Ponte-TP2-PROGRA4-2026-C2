import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Types } from "mongoose";

@Schema({ timestamps: true })
export class Compartir {
    @Prop({ type: Types.ObjectId, ref: 'Publicacione', required: true })
    publicacion: Types.ObjectId;

    @Prop({ type: Types.ObjectId, ref: 'Usuario', required: true })
    remitente: Types.ObjectId;

    @Prop({ type: Types.ObjectId, ref: 'Usuario', required: true })
    destinatario: Types.ObjectId;
}

export const CompartidoSchema = SchemaFactory.createForClass(Compartir);
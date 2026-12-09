import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Types } from "mongoose";

@Schema({ timestamps: true })
export class VisitasPerfil {

  @Prop({ type: Types.ObjectId, ref: 'Usuario', required: true })
  perfilId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Usuario', required: true })
  visitanteId: Types.ObjectId;
}

export const VisitaPerfilSchema = SchemaFactory.createForClass(VisitasPerfil);

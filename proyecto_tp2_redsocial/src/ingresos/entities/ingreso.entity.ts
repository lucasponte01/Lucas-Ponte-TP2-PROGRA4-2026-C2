import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Types } from "mongoose";

@Schema({ timestamps: true})
export class Ingreso {
    @Prop({ type: Types.ObjectId, ref: 'Usuario', required: true })
    usuarioId: Types.ObjectId;
}
export const IngresoSchema = SchemaFactory.createForClass(Ingreso);
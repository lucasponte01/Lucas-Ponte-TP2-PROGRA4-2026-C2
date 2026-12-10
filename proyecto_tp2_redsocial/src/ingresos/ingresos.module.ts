import { Module } from '@nestjs/common';
import { IngresosService } from './ingresos.service.js';
import { IngresosController } from './ingresos.controller.js';
import { MongooseModule } from '@nestjs/mongoose';
import { Ingreso, IngresoSchema } from './entities/ingreso.entity.js';

@Module({
  imports:[MongooseModule.forFeature([{ name: Ingreso.name, schema: IngresoSchema }])],
  controllers: [IngresosController],
  providers: [IngresosService],
})
export class IngresosModule {}

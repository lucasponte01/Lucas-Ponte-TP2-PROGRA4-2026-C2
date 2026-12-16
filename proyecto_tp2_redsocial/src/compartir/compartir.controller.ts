import { Controller, Get, Post, Body, Patch, Param, Delete, Req, UseGuards } from '@nestjs/common';
import { CompartirService } from './compartir.service.js';
import { CreateCompartirDto } from './dto/create-compartir.dto.js';
import { UpdateCompartirDto } from './dto/update-compartir.dto.js';
import { TokenGuard } from '../auth/token.guard.js';

@Controller('compartir')
@UseGuards(TokenGuard)
export class CompartirController {
  constructor(private readonly compartirService: CompartirService) {}


  @Post()
  compartir(@Req() req: any, @Body() dto: CreateCompartirDto) {
    return this.compartirService.compartir(req.user.userId, dto);
  }

  @Get('recibidos')
  listarRecibidos(@Req() req: any) {
    return this.compartirService.listarRecibidos(req.user.userId);
  }

  @Post()
  create(@Body() createCompartirDto: CreateCompartirDto) {
    return this.compartirService.create(createCompartirDto);
  }

  @Get()
  findAll() {
    return this.compartirService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.compartirService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateCompartirDto: UpdateCompartirDto) {
    return this.compartirService.update(+id, updateCompartirDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.compartirService.remove(+id);
  }
}

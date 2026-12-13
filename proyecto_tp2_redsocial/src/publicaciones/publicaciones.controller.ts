import { Controller, Get, Post, Body, Patch, Param, Delete, UploadedFile, UseInterceptors, Query, Req, UseGuards } from '@nestjs/common';
import { PublicacionesService } from './publicaciones.service.js';
import { CreatePublicacioneDto } from './dto/create-publicacione.dto.js';
import { UpdatePublicacioneDto } from './dto/update-publicacione.dto.js';
import { FileInterceptor } from '@nestjs/platform-express';
import { TokenGuard } from '../auth/token.guard.js';

@Controller('publicaciones')
export class PublicacionesController {
  constructor(private readonly publicacionesService: PublicacionesService) {}
  
  @Post('crear')
  @UseInterceptors(FileInterceptor('imagen'))
  create(
  @Body() createPublicacioneDto: CreatePublicacioneDto, 
  @UploadedFile() file?: Express.Multer.File,
  @Body('userId') userId?: string) {
    return this.publicacionesService.create(createPublicacioneDto, file ,userId);
  }
//limit y offset son para paginacion de bd sql, sort es para ordenar y userId es para filtrar por usuario
  @Get('listar')
  findAll(
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
    @Query('sort') sort?: string,         
    @Query('userId') userId?: string,
    @Query('incluirInactivos') incluirInactivos?: string,
  ) {
    return this.publicacionesService.findAll({ limit, offset, sort, userId, incluirInactivos, });
  }

  @Post(':id/like')
  darLike(@Param('id') id: string, @Body('userId') userId: string) {
    return this.publicacionesService.Like(id, userId);
  } 

  @Get('guardados')
      @UseGuards(TokenGuard)
      obtenerGuardadas(@Req() req: any) {
        return this.publicacionesService.obtenerGuardadas(req.user.nombreUsuario);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.publicacionesService.findOne(id);
  }

  @Patch(':id/alta')
  darDeAlta(@Param('id') id: string, @Body('esAdmin') esAdmin: boolean) {
  return this.publicacionesService.altaLogica(id, esAdmin || false);
  }

  
    
  @Delete(':id')
  remove(@Param('id') id: string, 
    @Body('userId') userId: string,
    @Body('esAdmin') esAdmin: boolean) {
    return this.publicacionesService.remove(id, userId, esAdmin || false );
  }

  

  @Post(':id/guardar')
  @UseGuards(TokenGuard)
  guardarPublicacion(@Param('id') id: string, @Req() req: any) {
    return this.publicacionesService.guardarPublicacion(id, req.user.nombreUsuario);
  }

  @Post(':id/quitar-guardado')
  @UseGuards(TokenGuard)
  quitarGuardado(@Param('id') id: string, @Req() req: any) {
    return this.publicacionesService.quitarGuardado(id, req.user.nombreUsuario);
  }
}


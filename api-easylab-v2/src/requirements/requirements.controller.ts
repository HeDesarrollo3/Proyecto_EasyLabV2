import {
    Controller,
    Get,
    Post,
    Patch,
    Delete,
    Body,
    Param,
    ParseIntPipe,
    UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { RequirementsService } from './requirements.service';
import { CreateRequirementDto, UpdateRequirementDto } from './requirements.dto';

@Controller('requirements')
export class RequirementsController {
    constructor(private readonly requirementsService: RequirementsService) {}

    /**
     * PUBLIC — Used by the mobile app.
     * Returns only active requirements ordered by sort_order.
     */
    @Get()
    findActive() {
        return this.requirementsService.findActive();
    }

    /**
     * PROTECTED — Admin panel only.
     * Returns all requirements regardless of isActive.
     */
    @UseGuards(AuthGuard('jwt'))
    @Get('admin')
    findAll() {
        return this.requirementsService.findAll();
    }

    @UseGuards(AuthGuard('jwt'))
    @Post()
    create(@Body() dto: CreateRequirementDto) {
        return this.requirementsService.create(dto);
    }

    @UseGuards(AuthGuard('jwt'))
    @Patch(':id')
    update(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: UpdateRequirementDto,
    ) {
        return this.requirementsService.update(id, dto);
    }

    @UseGuards(AuthGuard('jwt'))
    @Delete(':id')
    remove(@Param('id', ParseIntPipe) id: number) {
        return this.requirementsService.remove(id);
    }
}

import { Controller, Get } from "@nestjs/common/decorators";
import { TagService } from "@app/tag/tag.service";

@Controller('tags')

export class TagController {
    constructor(private readonly tagService: TagService){
        // this.tagService.findAll().then((data) => console.log(data));
    }
    
    @Get()
    async findAll(): Promise<{ tags: string[] }> {
        const tags = await this.tagService.findAll();
        return {
            tags: tags.map((tag) => tag.name)
        }
    }
}
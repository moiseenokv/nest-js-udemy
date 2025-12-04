import { CreateArticleDto } from "@app/article/dto/createArticle.dto";
import { ArgumentMetadata, HttpException, HttpStatus, PipeTransform } from "@nestjs/common";
import { plainToClass, plainToInstance } from "class-transformer";
import { validate, ValidationError } from "class-validator";

export class BackendValidationPipe implements PipeTransform {

    async transform(value: any, metadata: ArgumentMetadata) {
        const object = plainToClass(CreateArticleDto, value)
        const errors = await validate(object);
        console.log('transform', value, errors)
        
        if(errors.length === 0) {
            return value;
        }

        throw new HttpException({errors: this.formatErrors(errors)}, HttpStatus.UNPROCESSABLE_ENTITY)
    }

    formatErrors(errors: ValidationError[]) {
        return errors.reduce((acc, error) =>{
            acc[error.property] = Object.values(error.constraints as object)
            return acc
        }, {})
    }
}
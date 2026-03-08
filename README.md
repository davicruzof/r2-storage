# @davicruzof/r2-storage

Módulo **NestJS** para **Cloudflare R2** (API compatível com S3): upload de imagens e arquivos, URLs públicas e injeção do cliente S3.

## Requisitos

- Node.js >= 18
- NestJS 10 ou 11
- Conta Cloudflare com R2 e bucket criado

## Instalação

```bash
npm install @davicruzof/r2-storage
```

```bash
yarn add @davicruzof/r2-storage
```

O cliente S3 (`@aws-sdk/client-s3`) é instalado automaticamente como dependência.

## Configuração

### forRoot (síncrono)

```typescript
import { Module } from '@nestjs/common';
import { R2Module } from '@davicruzof/r2-storage';

@Module({
  imports: [
    R2Module.forRoot({
      accountId: process.env.R2_ACCOUNT_ID!,
      accessKeyId: process.env.R2_ACCESS_KEY_ID!,
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
      bucketName: process.env.R2_BUCKET_NAME!,
      publicBaseUrl: process.env.R2_PUBLIC_URL, // opcional
    }),
  ],
})
export class AppModule {}
```

### forRootAsync (assíncrono)

Útil com `ConfigService` ou outras fontes de configuração:

```typescript
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { R2Module } from '@davicruzof/r2-storage';

@Module({
  imports: [
    R2Module.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        accountId: config.getOrThrow('R2_ACCOUNT_ID'),
        accessKeyId: config.getOrThrow('R2_ACCESS_KEY_ID'),
        secretAccessKey: config.getOrThrow('R2_SECRET_ACCESS_KEY'),
        bucketName: config.getOrThrow('R2_BUCKET_NAME'),
        publicBaseUrl: config.get('R2_PUBLIC_URL'),
      }),
    }),
  ],
})
export class AppModule {}
```

## Uso

Injete `R2StorageService` em controllers ou outros services:

```typescript
import { Controller, Post, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { R2StorageService } from '@davicruzof/r2-storage';

@Controller('upload')
export class UploadController {
  constructor(private readonly r2: R2StorageService) {}

  @Post('image')
  @UseInterceptors(FileInterceptor('file'))
  async upload(@UploadedFile() file: Express.Multer.File) {
    const path = `images/${Date.now()}-${file.originalname}`;
    const result = await this.r2.uploadImage(file.buffer, path, {
      contentType: file.mimetype,
    });
    return result; // { path, bucket }
  }

  @Post('image-with-url')
  @UseInterceptors(FileInterceptor('file'))
  async uploadWithUrl(@UploadedFile() file: Express.Multer.File) {
    const path = `images/${Date.now()}-${file.originalname}`;
    const result = await this.r2.uploadImageAndGetPublicUrl(file.buffer, path, {
      contentType: file.mimetype,
    });
    return result; // { path, bucket, publicUrl }
  }
}
```

### Métodos do R2StorageService

| Método | Descrição |
|--------|-----------|
| `uploadImage(buffer, path, options?)` | Envia um buffer para o bucket. Retorna `{ path, bucket }`. |
| `getPublicUrl(path)` | Monta a URL pública do arquivo (requer `publicBaseUrl` configurado). |
| `uploadImageAndGetPublicUrl(buffer, path, options?)` | Faz o upload e retorna `{ path, bucket, publicUrl }`. |

### Opções de upload

- `contentType` (opcional): MIME type (ex: `image/jpeg`, `image/png`). Padrão: `image/jpeg`.

### Opções do módulo (R2ModuleOptions)

| Campo | Obrigatório | Descrição |
|-------|-------------|-----------|
| `accountId` | Sim | ID da conta Cloudflare |
| `accessKeyId` | Sim | Access Key do R2 (Manage R2 API Tokens) |
| `secretAccessKey` | Sim | Secret Access Key do R2 |
| `bucketName` | Sim | Nome do bucket |
| `publicBaseUrl` | Não | URL base pública (ex: `https://pub-xxx.r2.dev` ou domínio customizado) |

## Licença

MIT

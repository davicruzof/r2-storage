import { Injectable, Inject } from '@nestjs/common';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { R2_CLIENT, R2_OPTIONS } from './r2.constants';
import type { R2ModuleOptions } from './interfaces/r2-module-options.interface';

export interface UploadImageOptions {
  /** MIME type (ex: image/jpeg, image/png). Padrão: image/jpeg */
  contentType?: string;
}

export interface UploadImageResult {
  /** Caminho do arquivo no bucket (ex: images/abc123.jpg) */
  path: string;
  /** Nome do bucket onde foi salvo */
  bucket: string;
}

export interface UploadImageWithPublicUrlResult extends UploadImageResult {
  /** URL pública do arquivo (requer publicBaseUrl configurado no módulo) */
  publicUrl: string;
}

/**
 * Serviço para envio de imagens (e outros arquivos) ao Cloudflare R2.
 * Injetável em qualquer módulo que importe R2Module.
 */
@Injectable()
export class R2StorageService {
  constructor(
    @Inject(R2_CLIENT) private readonly client: S3Client,
    @Inject(R2_OPTIONS) private readonly options: R2ModuleOptions,
  ) {}

  /**
   * Envia uma imagem (buffer) para o R2.
   * @param buffer Conteúdo do arquivo (ex: buffer de multipart/form-data)
   * @param path Caminho no bucket (ex: "images/usuarios/uid/foto.jpg")
   * @param options contentType
   * @returns path e bucket do arquivo salvo
   */
  async uploadImage(
    buffer: Buffer,
    path: string,
    options: UploadImageOptions = {},
  ): Promise<UploadImageResult> {
    const { contentType = 'image/jpeg' } = options;

    await this.client.send(
      new PutObjectCommand({
        Bucket: this.options.bucketName,
        Key: path,
        Body: buffer,
        ContentType: contentType,
      }),
    );

    return {
      path,
      bucket: this.options.bucketName,
    };
  }

  /**
   * Retorna a URL pública do arquivo no R2.
   * Só funciona se publicBaseUrl estiver configurado no R2Module (domínio público ou r2.dev).
   */
  getPublicUrl(path: string): string {
    const base = this.options.publicBaseUrl?.replace(/\/$/, '') ?? '';
    const encodedPath = path.split('/').map(encodeURIComponent).join('/');
    return base ? `${base}/${encodedPath}` : '';
  }

  /**
   * Envia uma imagem e retorna path, bucket e URL pública em um único passo.
   */
  async uploadImageAndGetPublicUrl(
    buffer: Buffer,
    path: string,
    options: UploadImageOptions = {},
  ): Promise<UploadImageWithPublicUrlResult> {
    const result = await this.uploadImage(buffer, path, options);
    const publicUrl = this.getPublicUrl(path);
    return { ...result, publicUrl };
  }
}

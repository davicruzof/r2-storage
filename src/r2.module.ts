import type { InjectionToken } from '@nestjs/common';
import { type DynamicModule, Global, Module } from '@nestjs/common';
import { S3Client } from '@aws-sdk/client-s3';
import { R2_CLIENT, R2_OPTIONS } from './r2.constants';
import type { R2ModuleOptions } from './interfaces/r2-module-options.interface';
import { R2StorageService } from './r2-storage.service';

/**
 * Módulo que centraliza a conexão com o Cloudflare R2 (API S3-compatível).
 */
@Global()
@Module({})
export class R2Module {
  static forRoot(options: R2ModuleOptions): DynamicModule {
    const client = new S3Client({
      region: 'auto',
      endpoint: `https://${options.accountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: options.accessKeyId,
        secretAccessKey: options.secretAccessKey,
      },
      forcePathStyle: true,
    });

    return {
      module: R2Module,
      providers: [
        { provide: R2_OPTIONS, useValue: options },
        { provide: R2_CLIENT, useValue: client },
        R2StorageService,
      ],
      exports: [R2_OPTIONS, R2_CLIENT, R2StorageService],
    };
  }

  static forRootAsync(options: {
    useFactory: (
      ...args: unknown[]
    ) => R2ModuleOptions | Promise<R2ModuleOptions>;
    inject?: InjectionToken[];
  }): DynamicModule {
    return {
      module: R2Module,
      providers: [
        {
          provide: R2_OPTIONS,
          useFactory: options.useFactory,
          inject: options.inject ?? [],
        },
        {
          provide: R2_CLIENT,
          useFactory: (opts: R2ModuleOptions) =>
            new S3Client({
              region: 'auto',
              endpoint: `https://${opts.accountId}.r2.cloudflarestorage.com`,
              credentials: {
                accessKeyId: opts.accessKeyId,
                secretAccessKey: opts.secretAccessKey,
              },
              forcePathStyle: true,
            }),
          inject: [R2_OPTIONS],
        },
        R2StorageService,
      ],
      exports: [R2_OPTIONS, R2_CLIENT, R2StorageService],
    };
  }
}

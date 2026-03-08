/**
 * Opções para configuração do R2Module (Cloudflare R2).
 */
export interface R2ModuleOptions {
  /** ID da conta Cloudflare (para montar o endpoint) */
  accountId: string;
  /** Access Key ID do R2 (Cloudflare Dashboard > R2 > Manage R2 API Tokens) */
  accessKeyId: string;
  /** Secret Access Key do R2 */
  secretAccessKey: string;
  /** Nome do bucket R2 */
  bucketName: string;
  /**
   * URL base pública do bucket (ex: https://pub-xxx.r2.dev ou domínio customizado).
   * Se definido, getPublicUrl() e uploadImageAndGetPublicUrl() usam essa base.
   */
  publicBaseUrl?: string;
}

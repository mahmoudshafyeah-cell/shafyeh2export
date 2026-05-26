import { createHash } from 'crypto';

export function computeMd5(content: string): string {
    return createHash('md5').update(content, 'utf8').digest('hex');
}
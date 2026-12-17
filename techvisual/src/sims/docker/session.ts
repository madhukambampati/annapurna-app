import { STORAGE_KEYS } from '../../lib/storage';
import { count, labSession, list, record, text } from '../shared/session';
import type { DockerWorld } from './docker';

function dictionary(value: unknown, check: (item: unknown) => boolean) {
  return record(value) && Object.keys(value).length <= 128 && Object.entries(value).every(([key, item]) =>
    !Object.hasOwn(Object.prototype, key) && text(key) && check(item));
}
const port = (v: unknown) => count(v) && v <= 65535;

function validDocker(w: unknown): w is DockerWorld {
  return record(w) && count(w.seq) && dictionary(w.volumes, count) &&
    list(w.images, 128, i => record(i) && text(i.repo) && text(i.id) && text(i.tag) && count(i.sizeMb)) &&
    list(w.containers, 128, c => record(c) && text(c.name) && text(c.image) && text(c.id) &&
      (c.status === 'running' || c.status === 'exited') && count(c.exitCode) && count(c.layerOrders) &&
      (c.volume === null || (text(c.volume) && record(w.volumes) && Object.hasOwn(w.volumes, c.volume))) &&
      (c.port === null || (record(c.port) && port(c.port.host) && port(c.port.container))) &&
      dictionary(c.env, item => text(item)));
}

export const dockerSession = labSession(STORAGE_KEYS.docker, validDocker);

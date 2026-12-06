// Paquetes: todos los paquetes publicados (GET /catalogo/paquetes).
import { bindShell } from '../core/shell.js';
import { bindPackageIndex } from '../core/packages-view.js';
import { PAGE_LIMITS } from '../core/config.js';

bindShell();
bindPackageIndex(document.getElementById('paquetes-todos'), { limit: PAGE_LIMITS.catalogo }).cargar(1);

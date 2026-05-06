import { Injectable, InternalServerErrorException, Logger, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SearchPobladorDto } from './dto/search-poblador.dto';
import { DonacionesPobladorDto } from './dto/donaciones-poblador.dto';

@Injectable()
export class TharsisService {
  private readonly logger = new Logger(TharsisService.name);
  private dssession: string | null = null;

  constructor(private configService: ConfigService) {}

  private get baseUrl(): string {
    return this.configService.get<string>('THARSIS_URL') || '';
  }

  /**
   * Logs into the Tharsis API and caches the dssession.
   */
  async login(): Promise<string> {
    const username = this.configService.get<string>('THARSIS_USER');
    const password = this.configService.get<string>('THARSIS_PASS');
    const url = `${this.baseUrl}/TsmClaseServidorSeguridad/"ValidarUsuario"/`;

    try {
      this.logger.log('Intentando login en Tharsis API...');
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          parametros: [username, password, '', ''],
        }),
      });

      if (!response.ok) {
        throw new Error(`Error HTTP: ${response.status}`);
      }

      const pragmaHeader = response.headers.get('pragma');
      if (!pragmaHeader) {
        throw new Error('No se recibió el header Pragma en la respuesta de Tharsis');
      }

      // El header es de la forma: dssession=434446.437173.137162,dssessionexpires=120000
      const dssessionMatch = pragmaHeader.match(/(dssession=[^,]+)/);
      if (dssessionMatch && dssessionMatch[1]) {
        this.dssession = dssessionMatch[1];
        this.logger.log(`Login en Tharsis exitoso. Sesión guardada en memoria.`);
        return this.dssession;
      } else {
        throw new Error('No se pudo extraer dssession del header Pragma');
      }
    } catch (error) {
      this.logger.error(`Error en login de Tharsis: ${error.message}`);
      throw new UnauthorizedException('No se pudo autenticar con Tharsis');
    }
  }

  /**
   * Busca un poblador usando el API de Tharsis.
   */
  async searchPoblador(dto: SearchPobladorDto): Promise<any> {
    // Si no tenemos sesión, iniciamos una.
    if (!this.dssession) {
      await this.login();
    }

    const url = `${this.baseUrl}/TsmClaseServidorPuestoSangradoProduccion/"ListaPoblador"/`;
    const body = {
      accionelemento: "Buscar",
      elemento: dto
    };

    try {
      let response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
          'Pragma': this.dssession as string,
        },
        body: JSON.stringify(body),
      });

      // Si la respuesta no es exitosa, puede que la sesión haya expirado. Intentamos re-autenticar.
      if (response.status === 401 || response.status === 403 || !response.ok) {
        this.logger.warn('La petición a Tharsis falló, intentando renovar sesión...');
        await this.login();
        response = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
            'Pragma': this.dssession as string,
          },
          body: JSON.stringify(body),
        });
      }

      if (!response.ok) {
        throw new Error(`Error HTTP: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      this.logger.error(`Error buscando poblador en Tharsis: ${error.message}`);
      throw new InternalServerErrorException('Error al consultar el poblador en Tharsis');
    }
  }

  /**
   * Obtiene los detalles completos de un poblador (incluye Grupo Sanguíneo).
   */
  async getPobladorDetalle(dto: DonacionesPobladorDto): Promise<any> {
    if (!this.dssession) {
      await this.login();
    }

    const url = `${this.baseUrl}/TsmClaseServidorPuestoSangradoProduccion/"Poblador"/`;
    const body = {
      accionelemento: "Consultar",
      vistaelemento: "vjPobladorDonacion",
      elemento: {
        idpoblador: dto.idpoblador
      }
    };

    try {
      let response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
          'Pragma': this.dssession as string,
        },
        body: JSON.stringify(body),
      });

      if (response.status === 401 || response.status === 403 || !response.ok) {
        this.logger.warn('La petición a Tharsis falló, intentando renovar sesión...');
        await this.login();
        response = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
            'Pragma': this.dssession as string,
          },
          body: JSON.stringify(body),
        });
      }

      if (!response.ok) {
        throw new Error(`Error HTTP: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      this.logger.error(`Error obteniendo detalle de poblador en Tharsis: ${error.message}`);
      throw new InternalServerErrorException('Error al consultar los detalles del poblador en Tharsis');
    }
  }

  /**
   * Obtiene la lista de pre-donaciones de un poblador.
   */
  async getPreDonaciones(dto: DonacionesPobladorDto): Promise<any> {
    if (!this.dssession) {
      await this.login();
    }

    const url = `${this.baseUrl}/TsmClaseServidorPuestoSangradoProduccion/"ListaPreDonacion"/`;
    const body = {
      accionelemento: "Buscar",
      elemento: dto
    };

    try {
      let response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
          'Pragma': this.dssession as string,
        },
        body: JSON.stringify(body),
      });

      if (response.status === 401 || response.status === 403 || !response.ok) {
        this.logger.warn('La petición a Tharsis falló, intentando renovar sesión...');
        await this.login();
        response = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
            'Pragma': this.dssession as string,
          },
          body: JSON.stringify(body),
        });
      }

      if (!response.ok) {
        throw new Error(`Error HTTP: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      this.logger.error(`Error obteniendo pre-donaciones en Tharsis: ${error.message}`);
      throw new InternalServerErrorException('Error al consultar las pre-donaciones en Tharsis');
    }
  }

  /**
   * Obtiene la lista de donaciones de un poblador.
   */
  async getDonaciones(dto: DonacionesPobladorDto): Promise<any> {
    if (!this.dssession) {
      await this.login();
    }

    const url = `${this.baseUrl}/TsmClaseServidorPuestoSangradoProduccion/"ListaDonacion"/`;
    const body = {
      accionelemento: "Buscar",
      elemento: {
        idpoblador: dto.idpoblador
      }
    };

    try {
      let response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
          'Pragma': this.dssession as string,
        },
        body: JSON.stringify(body),
      });

      if (response.status === 401 || response.status === 403 || !response.ok) {
        this.logger.warn('La petición a Tharsis falló, intentando renovar sesión...');
        await this.login();
        response = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
            'Pragma': this.dssession as string,
          },
          body: JSON.stringify(body),
        });
      }

      if (!response.ok) {
        throw new Error(`Error HTTP: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      this.logger.error(`Error obteniendo donaciones en Tharsis: ${error.message}`);
      throw new InternalServerErrorException('Error al consultar las donaciones en Tharsis');
    }
  }
}

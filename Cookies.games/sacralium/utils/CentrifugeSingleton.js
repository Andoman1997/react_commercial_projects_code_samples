import { Centrifuge } from 'centrifuge';
import { routConnection } from '../api/routeConnection';
import { RequestCommand } from '../helper/reqRspName';

const connectionUrl = routConnection(process.env.REACT_APP_RUN);

/**
 * Singleton pattern for Centrifuge WebSocket connection.
 * 
 * Ensures only one connection instance exists across the application,
 * preventing multiple connections and resource leaks. The connection
 * is reused across component mounts/unmounts.
 */
export class CentrifugeSingleton {
  static instance;

  static getInstance(authToken) {
    if (!CentrifugeSingleton.instance) {
      CentrifugeSingleton.instance = new Centrifuge(connectionUrl, {
        data: {
          $type: RequestCommand.RequestAuthByJwt,
          jwt: authToken,
        },
      });
    }
    return CentrifugeSingleton.instance;
  }
}


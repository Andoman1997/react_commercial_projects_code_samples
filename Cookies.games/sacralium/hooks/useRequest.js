import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import isEmpty from 'lodash/isEmpty';
import { useManagerGame } from '../manager/managerGame';
import { Changer } from '../manager/managerGameChanger';
import { sendToChat } from '../store/reducer/Slices/SlicesChat';

// Request command constants (simplified)
const RequestCommand = {
  RequestChatText: 37,
  RequestChatPersonalText: 39,
  RequestChatTextAllUsers: 41,
  RequestGroupCreate: 77,
  RequestGroupInvite: 78,
  RequestGroupHeroKick: 80,
  RequestLocationMove: 62,
  RequestHeroInfo: 22,
  RequestCheatAddExperience: 7,
  RequestCheatAddItem: 8,
  RequestCheatAddToInventory: 28,
  RequestCheatAddWeaponSkill: 11,
  RequestCheatAddEquipmentPoints: 9,
  RequestCheatAddMoney: 10,
  RequestCheatReset: 12,
};

/**
 * Extracts hero IDs from chat mention syntax: %name&id*
 */
const getHeroIds = (text) =>
  text.match(/[^%]+(?=\*)/g)?.map((hero) => hero.split('&')[1]);

/**
 * Extracts hero IDs and user object from text and mentions list.
 */
const getHeroIdsAndUser = (text, mentions) => {
  const heroIds = getHeroIds(text);
  const user = mentions?.find(({ id: heroId }) => heroId === heroIds[0]);

  if (heroIds.length === 0) {
    console.error('Heroes not found');
    return;
  }

  return { heroIds, user };
};

/**
 * Custom hook for sending RPC requests via Centrifuge real-time connection.
 * 
 * Handles complex command parsing including:
 * - Chat commands (/to, /yell, /invite, /kick)
 * - Cheat commands for development
 * - Group management
 * - Location movement
 * 
 * Uses async/await for request handling and dispatches responses
 * through the managerGame command handler.
 */
export const useRequest = () => {
  const dispatch = useDispatch();
  const [command] = useManagerGame();
  const [status, setStatus] = useState(false);
  const applications = useSelector((state) => state.applicationsList);
  const heroGroup = useSelector((state) => state.groups.heroGroup);
  const userMain = useSelector((state) => state.allUserData.user_main);

  let centrifuge = useSelector((state) => state.connectionApi.data);

  /**
   * Sends RPC request and processes response array.
   * Each response is passed to the command handler for state updates.
   */
  const toSendData = async (cmd, data, other) => {
    return await centrifuge?.rpc(cmd.toString(), { $type: cmd, ...data }).then(
      async (res) => {
        if (res.data.length) {
          for (let i = 0; i < res.data.length; i++) {
            await command(res.data[i], other, applications);
            setStatus(!status);
          }
          return res.data;
        }
      },
      (err) => {
        console.log('rpc error toSendData', err);
      },
    );
  };

  const requestSend = {
    /**
     * Handles chat message sending with command parsing.
     * Supports slash commands for private messages, group invites, etc.
     */
    sendChat: async ({ text, type }, mentions) => {
      let resultText = text.split(' ', 4);
      
      // Cheat commands (development only)
      if (resultText[0] === '/cheat') {
        switch (resultText[1]) {
          case 'add_experience':
            toSendData(
              RequestCommand.RequestCheatAddExperience,
              { exp: Number(resultText[2]) },
              {
                cheat: resultText[1],
                val: resultText[2],
              },
            );
            break;
          case 'add_item':
            toSendData(
              RequestCommand.RequestCheatAddItem,
              { item_id: resultText[2] },
              {
                cheat: resultText[1],
                val: resultText[2],
              },
            );
            break;
          case 'add_money':
            toSendData(
              RequestCommand.RequestCheatAddMoney,
              { count: Number(resultText[2]), money_type: 1 },
              {
                cheat: resultText[1],
                val: resultText[2],
              },
            );
            break;
          case 'reset':
            toSendData(RequestCommand.RequestCheatReset);
            window.location.reload();
            break;
          default:
            break;
        }
      } 
      // Private message command
      else if (resultText[0] === '/to') {
        const heroIds = getHeroIds(text);
        toSendData(RequestCommand.RequestChatPersonalText, {
          text: text,
          ids: heroIds,
        });
      } 
      // Global message command
      else if (resultText[0] === '/yell') {
        toSendData(RequestCommand.RequestChatTextAllUsers, { text });
      } 
      // Group invite command
      else if (resultText[0] === '/invite') {
        const { heroIds, user } = getHeroIdsAndUser(text, mentions);

        if (!user) {
          // Fetch hero info if not in mentions
          requestSend
            .sendData('RequestHeroInfo', { id: heroIds[0] })
            .then(async (res) => {
              const user = {
                display: res[0].characterInfo.characterData.name,
                id: res[0].characterInfo.characterData.id,
                userId: res[0].characterInfo.characterData.userId,
              };

              const inviteData = {
                invite_user_id: res[0].characterInfo.characterData.userId,
                invite_character_id: heroIds[0],
              };

              if (isEmpty(heroGroup)) {
                await toSendData(RequestCommand.RequestGroupCreate, {});
                await toSendData(RequestCommand.RequestGroupInvite, inviteData);
              } else {
                await toSendData(RequestCommand.RequestGroupInvite, inviteData);
              }
              
              const { toChat } = Changer.toChatGroup(
                heroGroup,
                userMain,
                'GroupInvite',
                user,
              );
              dispatch(sendToChat(toChat));
            });
        } else {
          const inviteData = {
            invite_user_id: user.userId,
            invite_character_id: heroIds[0],
          };

          if (isEmpty(heroGroup)) {
            await toSendData(RequestCommand.RequestGroupCreate, {});
            await toSendData(RequestCommand.RequestGroupInvite, inviteData);
          } else {
            await toSendData(RequestCommand.RequestGroupInvite, inviteData);
          }
          
          const { toChat } = Changer.toChatGroup(
            heroGroup,
            userMain,
            'GroupInvite',
            user,
          );
          dispatch(sendToChat(toChat));
        }
      } 
      // Group kick command
      else if (resultText[0] === '/kick') {
        const { heroIds, user } = getHeroIdsAndUser(text, mentions);
        const inviteData = {
          character_name: user.display,
          character_id: heroIds[0],
        };
        await toSendData(RequestCommand.RequestGroupHeroKick, inviteData);

        const { toChat } = Changer.toChatGroup(
          heroGroup,
          userMain,
          'GroupHeroKick',
          user,
        );
        dispatch(sendToChat(toChat));
      } 
      // Regular chat message
      else {
        switch (type) {
          case 'chat':
            toSendData(RequestCommand.RequestChatText, {
              text: text,
            });
            break;
          default:
            break;
        }
      }
    },

    /**
     * Generic data sending method.
     */
    sendData: async (req, data) => {
      return await toSendData(RequestCommand[req], data);
    },

    /**
     * Sets up Centrifuge channel subscription for real-time updates.
     */
    sendChanel: (centrifugeInit) => {
      centrifugeInit.on('publication', function (ctx) {
        for (let i = 0; i < ctx.data.length; i++) {
          command(ctx.data[i]);
        }
      });
    },
  };

  return [requestSend, applications];
};


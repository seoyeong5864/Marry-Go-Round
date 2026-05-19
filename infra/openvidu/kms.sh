#!/bin/bash -x
# openvidu-dev Kurento 기동 시 WebRtcEndpoint.conf.ini 생성 (공인 IP ICE 후보)
set -e

KMS_STUN_IP_AUX="stun.l.google.com"
KMS_STUN_PORT_AUX="19302"

if [ -n "$KMS_STUN_IP" ] && [ -n "$KMS_STUN_PORT" ]; then
  KMS_STUN_IP_AUX="${KMS_STUN_IP}"
  KMS_STUN_PORT_AUX="${KMS_STUN_PORT}"
fi

CONF=/etc/kurento/modules/kurento/WebRtcEndpoint.conf.ini
echo "stunServerAddress=${KMS_STUN_IP_AUX}" > "${CONF}"
echo "stunServerPort=${KMS_STUN_PORT_AUX}" >> "${CONF}"
if [ -n "$KMS_TURN_URL" ]; then
  echo "turnURL=${KMS_TURN_URL}" >> "${CONF}"
fi
if [ -n "$KMS_EXTERNAL_IPV4" ]; then
  echo "externalIPv4=${KMS_EXTERNAL_IPV4}" >> "${CONF}"
fi

RTP_CONF=/etc/kurento/modules/kurento/BaseRtpEndpoint.conf.ini
if [ -n "$KMS_MIN_PORT" ] && [ -n "$KMS_MAX_PORT" ]; then
  {
    echo "minPort=${KMS_MIN_PORT}"
    echo "maxPort=${KMS_MAX_PORT}"
  } > "${RTP_CONF}"
fi

cat /etc/hosts | sed '/::1/d' | tee /etc/hosts > /dev/null

export GST_DEBUG=Kurento*:5

exec /usr/bin/kurento-media-server "$@"

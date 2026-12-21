import React from 'react';
import { FaceLivenessDetectorCore } from '@aws-amplify/ui-react-liveness';
import '@aws-amplify/ui-react/styles.css';

const displayText = {
  startScreenBeginCheckText: 'Iniciar verificação', cancelLivenessCheckText: 'Cancelar verificação',
  hintMoveFaceFrontOfCameraText: 'Coloque seu rosto em frente à câmera', hintTooManyFacesText: 'Deixe apenas seu rosto na imagem',
  hintFaceDetectedText: 'Rosto detectado', hintCanNotIdentifyText: 'Não foi possível identificar o rosto',
  hintTooCloseText: 'Afaste um pouco o rosto', hintTooFarText: 'Aproxime o rosto', hintConnectingText: 'Conectando…',
  hintVerifyingText: 'Verificando sua presença…', hintCheckCompleteText: 'Captura concluída',
  hintIlluminationTooBrightText: 'Diminua a iluminação', hintIlluminationTooDarkText: 'Procure um local mais iluminado',
  hintIlluminationNormalText: 'Iluminação adequada', hintHoldFaceForFreshnessText: 'Mantenha o rosto parado',
  hintCenterFaceText: 'Centralize seu rosto', hintCenterFaceInstructionText: 'Posicione o rosto no centro da imagem',
  hintFaceOffCenterText: 'Centralize seu rosto', hintMatchIndicatorText: 'Acompanhe o indicador na tela',
  cameraMinSpecificationsHeadingText: 'Câmera incompatível', cameraMinSpecificationsMessageText: 'Use uma câmera e um navegador compatíveis para continuar.',
  cameraNotFoundHeadingText: 'Câmera não encontrada', cameraNotFoundMessageText: 'Confira a câmera e a permissão do aplicativo.',
  retryCameraPermissionsText: 'Tentar permitir a câmera', waitingCameraPermissionText: 'Aguardando permissão da câmera', a11yVideoLabelText: 'Captura ao vivo da câmera',
  goodFitCaptionText: 'Posição correta', goodFitAltText: 'Exemplo de rosto bem posicionado', tooFarCaptionText: 'Muito distante', tooFarAltText: 'Exemplo de rosto muito distante',
  photosensitivityWarningHeadingText: 'Aviso sobre luzes', photosensitivityWarningBodyText: 'Esta verificação pode exibir luzes coloridas. Se você tem sensibilidade à luz, cancele e procure o responsável para uma alternativa.',
  photosensitivityWarningInfoText: 'Informações sobre sensibilidade à luz', photosensitivityWarningLabelText: 'Aviso de sensibilidade à luz',
  recordingIndicatorText: 'Capturando', errorLabelText: 'Não foi possível concluir', tryAgainText: 'Tentar novamente',
  connectionTimeoutHeaderText: 'Falha na conexão', connectionTimeoutMessageText: 'Confira sua internet e tente novamente.',
  timeoutHeaderText: 'Tempo esgotado', timeoutMessageText: 'Inicie uma nova verificação.',
  faceDistanceHeaderText: 'Ajuste a distância', faceDistanceMessageText: 'Aproxime o rosto conforme o indicador.',
  multipleFacesHeaderText: 'Mais de um rosto', multipleFacesMessageText: 'Faça a verificação sozinho.',
  clientHeaderText: 'Verificação interrompida', clientMessageText: 'Confira a câmera e tente novamente.',
  serverHeaderText: 'Serviço indisponível', serverMessageText: 'Tente novamente em alguns instantes.',
  landscapeHeaderText: 'Ajuste a posição do aparelho', landscapeMessageText: 'Use o aparelho na posição indicada.', portraitMessageText: 'Mantenha o aparelho na vertical.',
};

export default function AttendanceFaceCapture({ challenge, onComplete, onCancel, onError }) {
  const credentialProvider = async () => ({ ...challenge.credentials, expiration: new Date(challenge.credentials.expiration) });
  return <FaceLivenessDetectorCore sessionId={challenge.sessionId} region={challenge.region} config={{ credentialProvider }} displayText={displayText} onAnalysisComplete={onComplete} onUserCancel={onCancel} onError={onError} />;
}

export interface TransformationResponse {
  texto_mejorado: string;
  explicacion: string;
  error?: string;
}

export interface TransformationRequest {
  contexto: string;
  mejora: string;
  texto: string;
}

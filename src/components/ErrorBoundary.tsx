import React from 'react';

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, errorMessage: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error?.message || 'Une erreur inattendue est survenue.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Erreur capturée par ErrorBoundary:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0A0A0B] text-[#F7F6F2] flex items-center justify-center px-6">
          <div className="max-w-lg w-full border border-white/15 bg-[#141417] p-8 text-center">
            <h1 className="font-display text-3xl text-[#E2C882] mb-3">
              Une interruption est survenue
            </h1>
            <p className="text-sm text-white/75 mb-6 leading-relaxed">
              Nous n’avons pas pu afficher cette section correctement. Vous pouvez recharger la page
              ou retourner à l’accueil de SOUL CHEZ SHOP.
            </p>
            <div className="flex flex-wrap gap-3 justify-center">
              <button
                type="button"
                onClick={() => window.location.assign('/')}
                className="px-6 py-3 bg-[#C9A24D] text-[#0A0A0B] text-sm font-semibold hover:bg-[#E2C882] transition-colors"
              >
                Retour à l’accueil
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-6 py-3 border border-white/25 text-white text-sm font-medium hover:border-white/60 transition-colors"
              >
                Recharger
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

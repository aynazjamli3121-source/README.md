(function () {
  const config = window.digitalCardConfig;
  if (!config || !config.locales) {
    console.error('window.digitalCardConfig with a "locales" object is required.');
    return;
  }

  const html = document.documentElement;
  const body = document.body;
  const card = document.getElementById('card');
  const nameEl = document.getElementById('name');
  const titleEl = document.getElementById('title');
  const bioEl = document.getElementById('bio');
  const avatarEl = document.getElementById('avatar');
  const companyNameTopEl = document.getElementById('companyNameTop');
  const companyNameEl = document.getElementById('companyName');
  const companyTaglineEl = document.getElementById('companyTagline');
  const badgeTitleEl = document.getElementById('badgeTitle');
  const badgeSubtitleEl = document.getElementById('badgeSubtitle');
  const brandLogoEl = document.getElementById('brandLogo');
  const brandLogoBadgeEl = document.getElementById('brandLogoBadge');
  const linksHeadingEl = document.getElementById('linksHeading');
  const hintEl = document.getElementById('hint');
  const languageLabelEl = document.getElementById('languageLabel');
  const linksList = document.getElementById('linksList');
  const template = document.getElementById('linkTemplate');
  const copyButton = document.getElementById('copyButton');
  const localeButtons = document.querySelectorAll('.language-button');
  const qrHeadingEl = document.getElementById('qrHeading');
  const qrCaptionEl = document.getElementById('qrCaption');
  const qrImageEl = document.getElementById('qrImage');

  const fallbackLocaleKey = config.defaultLocale && config.locales[config.defaultLocale]
    ? config.defaultLocale
    : (config.locales.en ? 'en' : Object.keys(config.locales)[0]);
  const fallbackLocale = config.locales[fallbackLocaleKey];
  const shareUrl = typeof config.shareUrl === 'string' && config.shareUrl.trim()
    ? config.shareUrl.trim()
    : window.location.href;

  const interfaceTexts = {
    en: {
      languageLabel: 'Language:',
      linksHeading: 'Connect with me',
      hint:
        'Host this page on GitHub Pages, Netlify, or any static hosting provider and share the link with your network.',
      copyButton: 'Copy link',
      copySuccess: 'Link copied!',
      copyError: 'Copy failed',
      qrHeading: 'Scan & connect',
      qrCaption: 'Scan to save this contact.'
    },
    fa: {
      languageLabel: 'زبان:',
      linksHeading: 'راه‌های ارتباطی',
      hint: 'این صفحه را روی یک سرویس میزبانی استاتیک قرار دهید و لینک آن را برای دیگران بفرستید.',
      copyButton: 'کپی لینک',
      copySuccess: 'لینک کپی شد!',
      copyError: 'کپی انجام نشد',
      qrHeading: 'کد را اسکن کنید',
      qrCaption: 'برای ذخیره کارت، کد را اسکن کنید.'
    }
  };

  function getLocaleData(localeKey) {
    return config.locales[localeKey];
  }

  function resolveText(localeKey, key) {
    const localeData = getLocaleData(localeKey);
    if (localeData && localeData[key]) {
      return localeData[key];
    }
    const fallbackValue = fallbackLocale && fallbackLocale[key];
    if (fallbackValue) {
      return fallbackValue;
    }
    const defaultPack = interfaceTexts[localeKey] || interfaceTexts.en;
    return defaultPack[key] || '';
  }

  function populateLinks(localeData) {
    const activeLinks = Array.isArray(localeData.links) && localeData.links.length
      ? localeData.links
      : (Array.isArray(fallbackLocale.links) ? fallbackLocale.links : []);

    linksList.innerHTML = '';

    activeLinks.forEach((link, index) => {
      const fallbackLink = Array.isArray(fallbackLocale.links) ? fallbackLocale.links[index] : undefined;
      const clone = template.content.cloneNode(true);
      const anchor = clone.querySelector('a');
      const label = clone.querySelector('.label');
      const value = clone.querySelector('.value');

      const href = link.url || (fallbackLink && fallbackLink.url) || '#';
      anchor.href = href;
      anchor.rel = href.startsWith('http') ? 'noopener' : 'noopener noreferrer';
      label.textContent = link.label || (fallbackLink && fallbackLink.label) || 'Link';
      value.textContent = link.value || (fallbackLink && fallbackLink.value) || link.url || href;

      linksList.appendChild(clone);
    });
  }

  function setCopyButtonTexts(localeKey) {
    const pack = interfaceTexts[localeKey] || interfaceTexts.en;
    const localeData = getLocaleData(localeKey) || {};
    const label = localeData.copyButton || pack.copyButton;
    const success = localeData.copySuccess || pack.copySuccess;
    const error = localeData.copyError || pack.copyError;

    copyButton.textContent = label;
    copyButton.dataset.label = label;
    copyButton.dataset.success = success;
    copyButton.dataset.error = error;
  }

  function render(localeKey) {
    const localeData = getLocaleData(localeKey) || fallbackLocale;
    const isRTL = localeKey === 'fa';

    html.lang = isRTL ? 'fa' : 'en';
    card.dir = isRTL ? 'rtl' : 'ltr';
    body.classList.toggle('rtl', isRTL);
    card.dataset.locale = localeKey;

    nameEl.textContent = resolveText(localeKey, 'name');
    titleEl.textContent = resolveText(localeKey, 'title');
    bioEl.textContent = resolveText(localeKey, 'bio');

    const companyName = resolveText(localeKey, 'companyName');
    if (companyNameEl) {
      companyNameEl.textContent = companyName;
    }
    if (companyNameTopEl) {
      companyNameTopEl.textContent = companyName || resolveText(localeKey, 'badgeTitle') || 'MBA CO';
    }
    if (companyTaglineEl) {
      companyTaglineEl.textContent = resolveText(localeKey, 'companyTagline');
    }
    if (badgeTitleEl) {
      badgeTitleEl.textContent = resolveText(localeKey, 'badgeTitle');
    }
    if (badgeSubtitleEl) {
      badgeSubtitleEl.textContent = resolveText(localeKey, 'badgeSubtitle');
    }

    const pageTitle = resolveText(localeKey, 'pageTitle') || 'Digital Business Card';
    document.title = pageTitle;

    if (config.avatar) {
      if (avatarEl) {
        avatarEl.src = config.avatar;
        avatarEl.alt = resolveText(localeKey, 'avatarAlt') || (isRTL ? 'تصویر پروفایل' : 'Profile photo');
        avatarEl.hidden = false;
      }
    } else if (avatarEl) {
      avatarEl.hidden = true;
    }

    const brandLogoSrc = config.brandLogo;
    if (brandLogoEl) {
      if (brandLogoSrc) {
        brandLogoEl.src = brandLogoSrc;
        brandLogoEl.hidden = false;
      } else {
        brandLogoEl.hidden = true;
      }
    }
    if (brandLogoBadgeEl) {
      if (brandLogoSrc) {
        brandLogoBadgeEl.src = brandLogoSrc;
        brandLogoBadgeEl.hidden = false;
      } else {
        brandLogoBadgeEl.hidden = true;
      }
    }

    const pack = interfaceTexts[localeKey] || interfaceTexts.en;
    languageLabelEl.textContent = localeData.languageLabel || pack.languageLabel;
    linksHeadingEl.textContent = localeData.linksHeading || pack.linksHeading;
    hintEl.textContent = localeData.hint || pack.hint;

    if (qrHeadingEl) {
      qrHeadingEl.textContent = localeData.qrHeading || pack.qrHeading;
    }
    if (qrCaptionEl) {
      qrCaptionEl.textContent = localeData.qrCaption || pack.qrCaption;
    }

    if (qrImageEl) {
      const qrSrc = config.qrImage || (shareUrl ? `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(shareUrl)}` : '');
      if (qrSrc) {
        qrImageEl.src = qrSrc;
        qrImageEl.alt = localeData.qrHeading || pack.qrHeading;
        qrImageEl.hidden = false;
      } else {
        qrImageEl.hidden = true;
      }
    }

    populateLinks(localeData);
    setCopyButtonTexts(localeKey);

    localeButtons.forEach((button) => {
      const buttonLocale = button.dataset.locale;
      if (buttonLocale === localeKey) {
        button.classList.add('is-active');
        button.setAttribute('aria-pressed', 'true');
      } else {
        button.classList.remove('is-active');
        button.setAttribute('aria-pressed', 'false');
      }
    });
  }

  localeButtons.forEach((button) => {
    const localeKey = button.dataset.locale;
    if (!config.locales[localeKey]) {
      button.disabled = true;
      button.classList.add('is-disabled');
      button.setAttribute('aria-disabled', 'true');
      return;
    }

    button.addEventListener('click', () => {
      render(localeKey);
    });
  });

  copyButton.addEventListener('click', async () => {
    const label = copyButton.dataset.label || copyButton.textContent;
    try {
      await navigator.clipboard.writeText(shareUrl);
      copyButton.textContent = copyButton.dataset.success || 'Copied!';
    } catch (error) {
      copyButton.textContent = copyButton.dataset.error || 'Copy failed';
      console.error('Failed to copy link:', error);
    }
    setTimeout(() => {
      copyButton.textContent = label;
    }, 2000);
  });

  render(fallbackLocaleKey);
})();

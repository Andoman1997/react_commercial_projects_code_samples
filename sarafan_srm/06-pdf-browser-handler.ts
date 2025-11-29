// PDF handling for different browsers - each works differently
// especially problematic iOS Chrome and Safari

// note: functions reachGoal, getCookie, refetchUserData, previewDocument
// should be imported or defined in real project
// left as is for demonstration

// example functions - in real project this would be imported
const reachGoal = (...args: any[]) => {
  // send analytics event
  console.log('Analytics event:', args);
};

const getCookie = (name: string): string | null => {
  // get cookie
  if (typeof document === 'undefined') return null;
  const matches = document.cookie.match(
    new RegExp('(?:^|; )' + name.replace(/([.$?*|{}()[\]\\/+^])/g, '\\$1') + '=([^;]*)')
  );
  return matches ? decodeURIComponent(matches[1]) : null;
};

const refetchUserData = async () => {
  // update user data
  console.log('Refetching user data...');
};

const previewDocument = async (item: any) => {
  // old method for opening PDF
  console.log('Preview document:', item);
};

export const previewDocumentWithNewAPI = async (item: any) => {
  try {
    // send analytics event
    // @ts-ignore
    reachGoal('download_document');

    // check session
    // @ts-ignore
    const sessionKey = getCookie('session_key');
    if (!sessionKey) {
      try {
        // @ts-ignore
        await refetchUserData();
      } catch (error) {
        return;
      }
    }

    // detect browser and platform
    const userAgent = navigator.userAgent;
    const isIOS = /iPad|iPhone|iPod/.test(userAgent);
    const isCriOS = /CriOS/.test(userAgent);
    const isChrome = /Chrome/.test(userAgent) && !/Edg/.test(userAgent);
    const isSafari = /^((?!chrome|android|crios).)*safari/i.test(userAgent);
    const isTelegram = userAgent.toLowerCase().includes('telegram');
    const isAndroid = /android/i.test(userAgent);
    const isBrave = /Brave/.test(userAgent);

    const isIOSChrome = isIOS && (isCriOS || isChrome) && !isBrave;

    const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://api.example.com';
    const itemTransactionId = item.transaction_id;

    try {
      const request = new Request(
        `${API_BASE_URL}/endpoint/${itemTransactionId}/endpoint/`,
        {
          method: 'GET',
          credentials: 'include',
        }
      );
      const response = await fetch(request);

      if (response.ok) {
        const contentType = response.headers.get('content-type');

        // if returned JSON - it's an S3 link
        if (contentType && contentType.includes('application/json')) {
          const s3FileData: any = await response.json();

          // iOS Chrome - most problematic, needs hack with invisible link
          if (isIOSChrome) {
            const link = document.createElement('a');
            link.href = s3FileData.url;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            link.style.position = 'fixed';
            link.style.top = '-1000px';
            link.style.left = '-1000px';
            link.style.opacity = '0';
            link.style.visibility = 'hidden';
            link.style.pointerEvents = 'none';
            link.style.zIndex = '-1';
            link.textContent = 'PDF Link';

            document.body.appendChild(link);
            link.click();

            setTimeout(() => {
              if (link && link.parentNode && document.body.contains(link)) {
                try {
                  document.body.removeChild(link);
                } catch (error) {}
              }
            }, 1000);

            return;
          }

          // Safari is also finicky
          if (isSafari) {
            await openPDFForAndroid(s3FileData.url);
            return;
          }

          // in Telegram just open in new window
          if (isTelegram) {
            try {
              const newWindow = window.open(s3FileData.url, '_blank');
              if (!newWindow || newWindow.closed) {
                window.location.href = s3FileData.url;
              }
            } catch (error) {
              window.location.href = s3FileData.url;
            }
            return;
          }

          // Android usually opens fine
          if (isAndroid) {
            window.open(s3FileData.url, '_blank');
            return;
          }

          // for others try to open, if fails - fallback
          try {
            window.open(s3FileData.url, '_blank');
          } catch (openError) {
            await openPDFForAndroid(s3FileData.url);
          }
          return;
        }
        // if returned PDF blob directly
        else if (contentType && contentType.includes('application/pdf')) {
          const data = await response.blob();
          const blob = new Blob([data], { type: 'application/pdf' });
          const filename = `${item.item_name || item.item_code || 'document'}.pdf`;
          openPDFWithDownload(blob, filename);
          return;
        }
      }
    } catch (newApiError) {}

    // if new API didn't work - try old method
    // @ts-ignore
    await previewDocument(item);
  } catch (e) {
    if (e instanceof TypeError && e.message.includes('Failed to fetch')) {
      // @ts-ignore
      await refetchUserData();
    }
  }
};

// open PDF in new window with custom HTML (for Safari/Android)
const openPDFForAndroid = async (pdfUrl: string) => {
  try {
    const newWindow = window.open(
      '',
      '_blank',
      'width=900,height=700,scrollbars=yes,resizable=yes'
    );
    if (newWindow) {
      newWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Document Preview</title>
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            body { 
              margin: 0; 
              padding: 0; 
              background: #f5f5f5;
              font-family: Arial, sans-serif;
            }
            .header {
              background: #fff;
              padding: 15px 20px;
              border-bottom: 1px solid #e0e0e0;
              display: flex;
              justify-content: space-between;
              align-items: center;
              box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            }
            .download-btn {
              background: #1976d2;
              color: white;
              border: none;
              padding: 10px 20px;
              border-radius: 6px;
              cursor: pointer;
              font-size: 14px;
            }
            .pdf-container {
              width: 100vw;
              height: calc(100vh - 70px);
              display: flex;
              justify-content: center;
              align-items: center;
              padding: 20px;
              box-sizing: border-box;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Document Preview</h1>
            <button class="download-btn" onclick="downloadPDF()">Download PDF</button>
          </div>
          <div class="pdf-container">
            <div class="loading">Loading preview...</div>
          </div>
          <script>
            function downloadPDF() {
              const link = document.createElement('a');
              link.href = '${pdfUrl}';
              link.download = 'document.pdf';
              link.target = '_blank';
              document.body.appendChild(link);
              link.click();
              setTimeout(() => {
                document.body.removeChild(link);
              }, 100);
            }
            
            async function loadPDF() {
              try {
                const container = document.querySelector('.pdf-container');
                container.innerHTML = '<div class="loading">Loading preview...</div>';
                
                const loadingTask = pdfjsLib.getDocument('${pdfUrl}');
                const pdf = await loadingTask.promise;
                
                const canvas = document.createElement('canvas');
                const context = canvas.getContext('2d');
                
                const page = await pdf.getPage(1);
                
                const viewport = page.getViewport({ scale: 1.0 });
                const containerWidth = container.clientWidth - 40;
                const containerHeight = container.clientHeight - 40;
                
                const scaleX = containerWidth / viewport.width;
                const scaleY = containerHeight / viewport.height;
                const scale = Math.min(scaleX, scaleY, 3.0);
                
                const scaledViewport = page.getViewport({ scale });
                canvas.width = scaledViewport.width;
                canvas.height = scaledViewport.height;
                
                context.imageSmoothingEnabled = true;
                context.imageSmoothingQuality = 'high';
                
                const renderContext = {
                  canvasContext: context,
                  viewport: scaledViewport,
                  enableWebGL: true
                };
                
                await page.render(renderContext).promise;
                
                container.innerHTML = '';
                canvas.className = 'pdf-viewer';
                container.appendChild(canvas);
                
              } catch (error) {
                const container = document.querySelector('.pdf-container');
                container.innerHTML = '<div class="error">Failed to load preview.<br><a href="${pdfUrl}" target="_blank">Open PDF</a></div>';
              }
            }
            
            window.addEventListener('load', loadPDF);
          </script>
        </body>
        </html>
      `);
      newWindow.document.close();
    } else {
      window.open(pdfUrl, '_self');
    }
  } catch (error) {
    window.location.href = pdfUrl;
  }
};

// open PDF via blob in iframe
const openPDFWithDownload = (blob: Blob, filename: string) => {
  const url = window.URL.createObjectURL(blob);
  const newWindow = window.open('', '_blank', 'width=800,height=600');
  if (newWindow) {
    newWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>PDF Preview</title>
        <style>
          body { margin: 0; padding: 0; }
          iframe { width: 100vw; height: 100vh; border: none; }
        </style>
      </head>
      <body>
        <iframe src="${url}"></iframe>
      </body>
      </html>
    `);
    newWindow.document.close();
  }
};

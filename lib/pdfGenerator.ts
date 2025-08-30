import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';

const generateHealthReportHTML = (data: HealthData): string => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Health Report - ${data.user.name}</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          line-height: 1.6;
          color: #1f2937;
          background: #ffffff;
        }
        
        .header {
          background: linear-gradient(135deg, #10b981, #059669);
          color: white;
          padding: 40px;
          text-align: center;
          margin-bottom: 30px;
        }
        
        .header h1 {
          font-size: 32px;
          font-weight: bold;
          margin-bottom: 10px;
        }
        
        .header p {
          font-size: 16px;
          opacity: 0.9;
        }
        
        .container {
          max-width: 800px;
          margin: 0 auto;
          padding: 0 20px;
        }
        
        .section {
          background: #ffffff;
          border: 1px solid #e5e7eb;
          border-radius: 12px;
          padding: 24px;
          margin-bottom: 24px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        }
        
        .section-title {
          font-size: 20px;
          font-weight: 600;
          color: #10b981;
          margin-bottom: 16px;
          display: flex;
          align-items: center;
        }
        
        .section-title::before {
          content: '';
          width: 4px;
          height: 20px;
          background: #10b981;
          margin-right: 12px;
          border-radius: 2px;
        }
        
        .info-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 16px;
          margin-bottom: 20px;
        }
        
        .info-item {
          padding: 16px;
          background: #f8fafc;
          border-radius: 8px;
          border-left: 3px solid #10b981;
        }
        
        .info-label {
          font-size: 14px;
          color: #6b7280;
          margin-bottom: 4px;
        }
        
        .info-value {
          font-size: 16px;
          font-weight: 600;
          color: #1f2937;
        }
        
        .status-indicator {
          display: inline-flex;
          align-items: center;
          padding: 6px 12px;
          border-radius: 20px;
          font-size: 14px;
          font-weight: 500;
          margin-bottom: 16px;
        }
        
        .status-unwell {
          background: #fef2f2;
          color: #dc2626;
          border: 1px solid #fecaca;
        }
        
        .status-good {
          background: #f0fdf4;
          color: #16a34a;
          border: 1px solid #bbf7d0;
        }
        
        .recommendations {
          background: #fffbeb;
          border: 1px solid #fed7aa;
          border-radius: 8px;
          padding: 16px;
          margin-top: 16px;
        }
        
        .recommendations h4 {
          color: #d97706;
          margin-bottom: 8px;
        }
        
        .recommendations ul {
          list-style: none;
          padding-left: 0;
        }
        
        .recommendations li {
          padding: 4px 0;
          padding-left: 20px;
          position: relative;
        }
        
        .recommendations li::before {
          content: '✓';
          position: absolute;
          left: 0;
          color: #d97706;
          font-weight: bold;
        }
        
        .symptoms-list {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 8px;
        }
        
        .symptom-tag {
          background: #fef2f2;
          color: #dc2626;
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 12px;
          border: 1px solid #fecaca;
        }
        
        .score-bar {
          background: #f3f4f6;
          height: 8px;
          border-radius: 4px;
          overflow: hidden;
          margin-top: 8px;
        }
        
        .score-fill {
          height: 100%;
          background: linear-gradient(90deg, #dc2626, #f59e0b, #10b981);
          border-radius: 4px;
          transition: width 0.3s ease;
        }
        
        .footer {
          text-align: center;
          padding: 20px;
          color: #6b7280;
          font-size: 14px;
          border-top: 1px solid #e5e7eb;
          margin-top: 40px;
        }
        
        @media print {
          body {
            background: white;
          }
          
          .section {
            break-inside: avoid;
          }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>Wellness Health Report</h1>
        <p>Comprehensive health assessment for ${data.user.name}</p>
        <p>Generated on ${data.user.date}</p>
      </div>
      
      <div class="container">
        <!-- Personal Information -->
        <div class="section">
          <h2 class="section-title">Personal Information</h2>
          <div class="info-grid">
            <div class="info-item">
              <div class="info-label">Name</div>
              <div class="info-value">${data.user.name}</div>
            </div>
            <div class="info-item">
              <div class="info-label">Report Date</div>
              <div class="info-value">${data.user.date}</div>
            </div>
          </div>
        </div>

        <!-- AI Health Assessment -->
        <div class="section">
          <h2 class="section-title">AI Health Assessment</h2>
          <div class="status-indicator ${data.healthStatus.prediction === 'unwell' ? 'status-unwell' : 'status-good'}">
            ${data.healthStatus.status} (${data.healthStatus.confidence}% confidence)
          </div>
          
          <div class="recommendations">
            <h4>AI Insights</h4>
            <p>${data.aiInsights}</p>
          </div>
        </div>

        <!-- Vital Signs -->
        <div class="section">
          <h2 class="section-title">Vital Signs & Activity</h2>
          <div class="info-grid">
            <div class="info-item">
              <div class="info-label">Heart Rate</div>
              <div class="info-value">${data.vitalSigns.heartRate} bpm</div>
            </div>
            <div class="info-item">
              <div class="info-label">HRV Score</div>
              <div class="info-value">${data.vitalSigns.hrv} ms</div>
            </div>
            <div class="info-item">
              <div class="info-label">Sleep Quality</div>
              <div class="info-value">${data.vitalSigns.sleep}</div>
            </div>
            <div class="info-item">
              <div class="info-label">Steps Today</div>
              <div class="info-value">${data.vitalSigns.steps.toLocaleString()}</div>
            </div>
          </div>
        </div>

        <!-- Check-in Responses -->
        <div class="section">
          <h2 class="section-title">Wellness Check-in</h2>
          
          <div style="margin-bottom: 20px;">
            <h3 style="color: #10b981; margin-bottom: 10px;">General Wellbeing</h3>
            <div class="info-item">
              <div class="info-label">Energy Level</div>
              <div class="info-value">${data.checkIn.generalWellbeing.energyLevel}</div>
            </div>
            <div class="info-item">
              <div class="info-label">Symptoms</div>
              <div class="symptoms-list">
                ${data.checkIn.generalWellbeing.symptoms.map(symptom => `<span class="symptom-tag">${symptom}</span>`).join('')}
              </div>
            </div>
            <div class="info-item">
              <div class="info-label">Notes</div>
              <div class="info-value">${data.checkIn.generalWellbeing.additionalNotes}</div>
            </div>
          </div>

          <div style="margin-bottom: 20px;">
            <h3 style="color: #10b981; margin-bottom: 10px;">Physical Symptoms</h3>
            <div class="info-item">
              <div class="info-label">Energy Level</div>
              <div class="info-value">${data.checkIn.physicalSymptoms.energyLevel}</div>
            </div>
            <div class="info-item">
              <div class="info-label">Symptoms</div>
              <div class="symptoms-list">
                ${data.checkIn.physicalSymptoms.symptoms.map(symptom => `<span class="symptom-tag">${symptom}</span>`).join('')}
              </div>
            </div>
          </div>

          <div>
            <h3 style="color: #10b981; margin-bottom: 10px;">Daily Functionality</h3>
            <div class="info-item">
              <div class="info-label">Energy Level</div>
              <div class="info-value">${data.checkIn.dailyFunctionality.energyLevel}</div>
            </div>
            <div class="info-item">
              <div class="info-label">Symptoms</div>
              <div class="symptoms-list">
                ${data.checkIn.dailyFunctionality.symptoms.map(symptom => `<span class="symptom-tag">${symptom}</span>`).join('')}
              </div>
            </div>
          </div>
        </div>


        <div class="footer">
          <p>This report was generated by the Wellness Health App AI system.</p>
          <p>For medical concerns, please consult with a healthcare professional.</p>
          <p>Report generated on ${new Date().toLocaleString()}</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

export const generateHealthReportPDF = async (healthData: HealthData): Promise<void> => {
  try {
    const htmlContent = generateHealthReportHTML(healthData);
    
    // Generate PDF
    const { uri } = await Print.printToFileAsync({
      html: htmlContent,
      base64: false,
      margins: {
        left: 20,
        top: 20,
        right: 20,
        bottom: 20,
      },
    });

    // Create a filename
    const fileName = `health-report-${healthData.user.name.replace(/\s+/g, '-')}-${new Date().toISOString().split('T')[0]}.pdf`;
    
    // Move the file to a permanent location
    const documentsDir = FileSystem.documentDirectory;
    if (!documentsDir) {
      throw new Error('Document directory not available');
    }
    
    const permanentUri = `${documentsDir}${fileName}`;
    await FileSystem.moveAsync({
      from: uri,
      to: permanentUri,
    });

    // Share the PDF
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(permanentUri, {
        mimeType: 'application/pdf',
        dialogTitle: 'Share Health Report',
      });
    } else {
      throw new Error('Sharing is not available on this platform');
    }

  } catch (error) {
    console.error('Error generating PDF:', error);
    throw error;
  }
};
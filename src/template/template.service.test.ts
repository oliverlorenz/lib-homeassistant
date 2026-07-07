import { mockReset } from 'jest-mock-extended';
import { mockHomeAssistantClient } from '../client/client.mocks';
import { TemplateService } from './template.service';

beforeEach(() => {
  mockReset(mockHomeAssistantClient);
});

describe('TemplateService', () => {
  describe('createInstance', () => {
    it('creates a TemplateService instance', () => {
      expect(TemplateService.createInstance(mockHomeAssistantClient)).toBeInstanceOf(
        TemplateService,
      );
    });
  });

  describe('renderTemplate', () => {
    it('renders the template and returns the rendered string', async () => {
      mockHomeAssistantClient.postText.mockResolvedValueOnce('21.5');
      const service = new TemplateService(mockHomeAssistantClient);

      const result = await service.renderTemplate('{{ states("sensor.living_room_temperature") }}');

      expect(result).toBe('21.5');
      expect(mockHomeAssistantClient.postText).toHaveBeenCalledWith('/api/template', {
        template: '{{ states("sensor.living_room_temperature") }}',
      });
    });

    it('returns an empty string when the template renders to an empty result', async () => {
      mockHomeAssistantClient.postText.mockResolvedValueOnce('');
      const service = new TemplateService(mockHomeAssistantClient);

      const result = await service.renderTemplate("{{ '' }}");

      expect(result).toBe('');
    });

    it('returns undefined when the client returns no response', async () => {
      mockHomeAssistantClient.postText.mockResolvedValueOnce(undefined);
      const service = new TemplateService(mockHomeAssistantClient);

      const result = await service.renderTemplate('{{ 1 + 1 }}');

      expect(result).toBeUndefined();
    });
  });

  describe('renderTemplateOrFail', () => {
    it('returns the rendered string', async () => {
      mockHomeAssistantClient.postText.mockResolvedValueOnce('21.5');
      const service = new TemplateService(mockHomeAssistantClient);

      await expect(
        service.renderTemplateOrFail('{{ states("sensor.living_room_temperature") }}'),
      ).resolves.toBe('21.5');
    });

    it('does not throw when the template renders to an empty string', async () => {
      mockHomeAssistantClient.postText.mockResolvedValueOnce('');
      const service = new TemplateService(mockHomeAssistantClient);

      await expect(service.renderTemplateOrFail("{{ '' }}")).resolves.toBe('');
    });

    it('throws a descriptive error when the client returns no response', async () => {
      mockHomeAssistantClient.postText.mockResolvedValueOnce(undefined);
      const service = new TemplateService(mockHomeAssistantClient);

      await expect(service.renderTemplateOrFail('{{ 1 + 1 }}')).rejects.toThrow(
        'Failed to render template: No response',
      );
    });
  });
});

import { AlertTriangle, CheckCircle2, FileDown, Layers3, Ruler } from 'lucide-react';
import type { ProductKind } from '../domain/types';

type Props = {
  productKind: ProductKind;
};

const AluminumGuide = () => (
  <div className="help-guide">
    <p className="help-guide__lead">
      Для готового расчёта нужны две вещи: точный размер изделия и выбранная комбинация профилей.
    </p>

    <ol className="help-guide__steps">
      <li>
        <Ruler size={18} aria-hidden />
        <div>
          <strong>Укажите размеры</strong>
          <p>
            Справа откройте «Размеры изделия», выберите «Размер ковра» или «Размер приямка» и
            внесите ширину и длину.
          </p>
        </div>
      </li>
      <li>
        <Layers3 size={18} aria-hidden />
        <div>
          <strong>Выберите состав полотна</strong>
          <p>
            Слева раскройте «Готовые комбинации» и нажмите «Применить». Программа сама повторит
            выбранный рисунок на весь ковёр.
          </p>
        </div>
      </li>
      <li>
        <CheckCircle2 size={18} aria-hidden />
        <div>
          <strong>Проверьте итог</strong>
          <p>
            В правом блоке должен появиться зелёный статус «Заполнено корректно» или «Подогнано под
            заказ».
          </p>
        </div>
      </li>
      <li>
        <FileDown size={18} aria-hidden />
        <div>
          <strong>Получите документы</strong>
          <p>
            Проверьте вкладки «Чертёж» и «Спецификация», сохраните проект и выберите «Экспорт» → PDF
            или PNG.
          </p>
        </div>
      </li>
    </ol>

    <section className="help-guide__section help-guide__section--warning">
      <div className="help-guide__section-title">
        <AlertTriangle size={18} aria-hidden />
        <h3>Если программа показывает остаток</h3>
      </div>
      <ul>
        <li>
          <strong>«Включите подгонку»</strong> — справа отметьте «Подогнать под размер заказчика».
          Программа распределит небольшую разницу по проставкам.
        </li>
        <li>
          <strong>«Комбинация не подходит к этому размеру»</strong> — не добавляйте планки наугад.
          Выберите другую готовую комбинацию и снова нажмите «Применить».
        </li>
        <li>
          Если состав профилей уже согласован с заказчиком, не меняйте его самостоятельно: уточните
          допустимый размер изделия у производства.
        </li>
      </ul>
    </section>

    <section className="help-guide__section">
      <h3>Если нужна своя комбинация</h3>
      <p>
        Добавьте слева один полный цикл профилей в нужном порядке, затем нажмите «Автозаполнить
        остаток». Скребок можно ставить только внутри полотна — первая и последняя планки должны быть
        широкими.
      </p>
    </section>
  </div>
);

const OptimaGuide = () => (
  <div className="help-guide">
    <p className="help-guide__lead">
      В режиме Optima Pro сначала задайте размер ковра, затем выберите цвета модулей и канта.
    </p>

    <ol className="help-guide__steps">
      <li>
        <Ruler size={18} aria-hidden />
        <div>
          <strong>Задайте размер</strong>
          <p>Справа укажите ширину и длину. Размер автоматически округляется по целым модулям.</p>
        </div>
      </li>
      <li>
        <Layers3 size={18} aria-hidden />
        <div>
          <strong>Выберите основу и кант</strong>
          <p>Слева выберите базовый цвет модулей, цвет канта и нужную раскладку рисунка.</p>
        </div>
      </li>
      <li>
        <CheckCircle2 size={18} aria-hidden />
        <div>
          <strong>Добавьте цветовые акценты</strong>
          <p>Выберите цвет кисти и нажимайте на отдельные модули в конструкторе.</p>
        </div>
      </li>
      <li>
        <FileDown size={18} aria-hidden />
        <div>
          <strong>Сохраните результат</strong>
          <p>Проверьте чертёж и спецификацию, сохраните проект и экспортируйте PDF или PNG.</p>
        </div>
      </li>
    </ol>
  </div>
);

export const HelpGuide = ({ productKind }: Props) =>
  productKind === 'optimaPro' ? <OptimaGuide /> : <AluminumGuide />;
